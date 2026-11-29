/** Passerelle entre les actions de l'Assistant L5R et le moteur de règles. */
import {
  applicableModifiers, armorModifierBonus, armorTN, assessmentTN, computePool, concentrationTn, createSpell, DAMAGE_MANEUVER_ID, DEFAULT_MANEUVERS, DISARM_MANEUVER_ID, findSkill, ignoresWoundPenalty,
  maneuverFreeRaises, maneuverRaises, modifiersOf, modifierTN, schoolContext, targetNumber, targetTnModifier, woundState,
  type ActionDef, type ActiveEffect, type Character, type CoreText, type Maneuver, type Modifier, type Pool, type PoolAction, type SchoolContext,
  rollStance, type CombatSub, type Situation, type SpellRing, type Stance,
} from "@carnet/core";
import { CALLED_ZONES, CONCENTRATE_ACTION_ID, FEINT, FEINT_MANEUVER_ID, KNOCKDOWN_QUADRUPED_COST, shownWoundMultiplier, TN_PER_RAISE, type CalledZone } from "../rules/l5r4e";
import type { Locale } from "../i18n";
import { formatPool } from "./format";

export interface RollOptions {
  /** ND de base choisi dans l'échelle. */
  tn: number;
  /** ND d'armure de la cible (attaques). */
  targetTN: number;
  /** Rang adverse (Évaluation en duel). */
  opponentRank: number;
  raises: number;
  free: number;
  extraRolled: number;
  flat: number;
  voidPoint: boolean;
  voidSkill: boolean;
  /** Option d'école : plusieurs points de Vide d'un coup (Shiba R1). */
  voidSpend: boolean;
  /** Relance des 1 de la spécialisation. */
  emphasis: boolean;
  /** Spécialisation choisie dans la liste du lanceur ("" : aucune ou non nommée), annexe D-c. */
  emphasisName: string;
  /** Zone du Coup ciblé (annexe E.2 C5). */
  calledZone: CalledZone;
  /** Renversement d'un quadrupède : 4 augmentations (C7). */
  quadruped: boolean;
  /** Dégâts qui suivent un Désarmement réussi : 2g1 sans la Force (C6). */
  disarm: boolean;
  /** Bonus de Centre du round précédent sur ce jet (E.3 F1). */
  centerBonus: boolean;
  /** Tir sur une cible au corps à corps : −10 (F9). */
  meleeTarget: boolean;
  /** Augmentations gratuites utilisées pour baisser le ND, −5 chacune (F8). */
  freeToTn: boolean;
  /** Total adverse d'un jet en opposition, s'il est saisi (F7). */
  opponentTotal: number | null;
  /** Sort : augmentations annoncées pour réduire le temps d'incantation (annexe F.2). */
  castRaises: number;
  /** Sort universel : élément choisi (null : celui à la plus grosse réserve). */
  spellElement: SpellRing | null;
  /** Agasha : autre Anneau pour 1 point de Vide (null : aucun). */
  spellRing: SpellRing | null;
  /** Cases de l'école cochées pour ce sort. */
  spellOptions: Readonly<Record<string, boolean>>;
  /** « Rester concentré » : dégâts subis (ND 5 + dégâts ; null : ND 10). */
  damageTaken: number | null;
}

/** Options du lanceur qui décrivent le sort lancé. */
export type SpellRollOptions = Pick<RollOptions, "spellElement" | "spellRing" | "spellOptions">;

const SPELL_RESET = { castRaises: 0, spellElement: null, spellRing: null, spellOptions: {}, damageTaken: null } as const;

export const DEFAULT_ROLL_OPTIONS: RollOptions = {
  tn: 15, targetTN: 20, opponentRank: 2, raises: 0, free: 0, extraRolled: 0, flat: 0,
  voidPoint: false, voidSkill: false, voidSpend: false, emphasis: false, emphasisName: "",
  calledZone: "limb", quadruped: false, disarm: false,
  centerBonus: false, meleeTarget: false, freeToTn: false, opponentTotal: null, ...SPELL_RESET,
};

/** Options d'un sort remises à zéro à chaque nouvelle action. */
export const SPELL_ROLL_RESET: Pick<RollOptions, "castRaises" | "damageTaken" | keyof SpellRollOptions> = SPELL_RESET;

/** Coût des manœuvres selon la variante choisie : zone du Coup ciblé, quadrupède renversé. */
export function maneuverCosts(opts: Pick<RollOptions, "calledZone" | "quadruped">): Record<string, number> {
  const costs: Record<string, number> = { called: CALLED_ZONES.find((z) => z.id === opts.calledZone)?.cost ?? 1 };
  if (opts.quadruped) costs.knockdown = KNOCKDOWN_QUADRUPED_COST;
  return costs;
}

/** Techniques d'école : situation de combat et cases cochées (annexe C.5). */
export interface SchoolInputs {
  mounted?: boolean;
  centerLastRound?: boolean;
  /** Techniques à cocher retenues pour ce jet. */
  selected?: ReadonlySet<string>;
  /** Valeurs saisies (Moto R2). */
  inputs?: Readonly<Record<string, number>>;
  /** Duel : Évaluation gagnée de 10 ou plus (F10). */
  assessmentWon?: boolean;
}

/** Une action donne-t-elle lieu à un jet ? */
export const isRollable = (a: ActionDef) => a.kind !== "info" && a.kind !== "move";

export function toPoolAction(a: ActionDef, spell: Partial<SpellRollOptions> = {}): PoolAction {
  const options = Object.entries(spell.spellOptions ?? {}).filter(([, on]) => on).map(([id]) => id);
  switch (a.kind) {
    case "spell":
      return {
        kind: "spell", spell: a.spell ?? createSpell(a.id),
        ...(spell.spellElement ? { element: spell.spellElement } : {}),
        ...(spell.spellRing ? { ring: spell.spellRing } : {}),
        options,
      };
    case "spellDamage":
      return { kind: "spellDamage", spell: a.spell ?? createSpell(a.id), options };
    case "damage":
      return { kind: "damage", weapon: a.weapon ?? { name: a.id, skill: "", dr: a.dr ?? "0g0" }, unarmed: a.unarmed };
    case "initiative":
      return { kind: "initiative" };
    case "trait":
      return { kind: "trait", trait: a.trait ?? "stamina" };
    default:
      return {
        kind: "skill", skill: a.skill ?? "", trait: a.trait ?? "agility", attack: a.attack,
        weapon: a.weapon, unarmed: a.unarmed, focus: a.id === "focus",
      };
  }
}

/** Compétence non maîtrisée (rang 0) : la case « Vide-compétence » est proposée. */
export function isUnskilled(c: Character, a: ActionDef): boolean {
  return a.kind === "skill" && (findSkill(c, a.skill ?? "")?.rank ?? 0) < 1;
}

/** Coché pour ce jet ? À défaut de choix, les bonus « d'office » le sont, pas les situationnels. */
export const isActive = (m: Modifier, toggles: Readonly<Record<string, boolean>>) => toggles[m.id] ?? m.mode === "always";

/** Bonus de jet actifs pour cette action, dans cette posture (HANDOFF annexe B). */
export function activeModifiers(c: Character, a: ActionDef, toggles: Readonly<Record<string, boolean>> = {}, stance: Stance = "attack"): Modifier[] {
  return applicableModifiers(c, toPoolAction(a), stance).filter((m) => isActive(m, toggles));
}

/** Bonus au ND d'armure des techniques et avantages actifs, dans cette posture. */
export function armorBonus(c: Character, toggles: Readonly<Record<string, boolean>> = {}, stance: Stance = "attack"): number {
  return armorModifierBonus(modifiersOf(c).filter((m) => m.appliesTo === "armor" && isActive(m, toggles)), stance);
}

/** Cases cochées (`Record` d'interface) → ensemble de clés. */
export const selectedKeys = (toggles: Readonly<Record<string, boolean>>): Set<string> =>
  new Set(Object.entries(toggles).filter(([, on]) => on).map(([k]) => k));

/** État de combat de l'interface, tel que le lit le moteur. */
export interface CombatUi {
  stance: Stance;
  fullDefenseBonus: number;
  voidArmor: boolean;
  armorToggles: Record<string, boolean>;
  mounted: boolean;
  centerLastRound: boolean;
  schoolArmor: Record<string, boolean>;
  stacks: Record<string, number>;
  /** « Je garde un allié » (F5), facultatif hors Assistant L5R. */
  guard?: boolean;
}

/** Posture des jets : celle choisie, ou le Centre implicite du duel iaijutsu (F10). */
export function uiRollStance(ui: { stance: Stance; situation?: Situation; sub?: CombatSub }): Stance {
  return rollStance({ stance: ui.stance, sub: ui.situation === "combat" ? ui.sub : undefined });
}

export function contextOf(
  ui: Pick<CombatUi, "stance" | "mounted" | "centerLastRound"> & { situation?: Situation; sub?: CombatSub; woundMultiplier?: number },
): SchoolContext {
  return schoolContext({ stance: uiRollStance(ui), mounted: ui.mounted, centerLastRound: ui.centerLastRound, woundMultiplier: ui.woundMultiplier && shownWoundMultiplier(ui.woundMultiplier) });
}

/** ND d'armure du personnage : posture, Vide, bonus de jet et techniques d'école. */
export function currentArmorTN(c: Character, ui: CombatUi): number {
  return armorTN(c, {
    stance: ui.stance, fullDefenseBonus: ui.fullDefenseBonus, voidArmor: ui.voidArmor,
    bonus: armorBonus(c, ui.armorToggles, ui.stance),
    mounted: ui.mounted, centerLastRound: ui.centerLastRound, selected: selectedKeys(ui.schoolArmor), stacks: ui.stacks, guard: ui.guard,
  });
}

export function poolFor(
  c: Character,
  a: ActionDef,
  opts: Pick<RollOptions, "extraRolled" | "voidPoint" | "voidSkill">
    & { voidSpend?: boolean; emphasisName?: string; disarm?: boolean; centerBonus?: boolean; meleeTarget?: boolean }
    & Partial<SpellRollOptions>,
  stance: Stance,
  modifiers: readonly Modifier[] = activeModifiers(c, a, {}, stance),
  school: SchoolInputs = {},
): Pool {
  return computePool(c, toPoolAction(a, opts), {
    stance,
    extraRolled: opts.extraRolled,
    voidPoint: opts.voidPoint,
    voidSkill: opts.voidSkill && isUnskilled(c, a),
    voidSpend: opts.voidSpend,
    emphasis: opts.emphasisName || undefined,
    disarm: a.kind === "damage" && !!opts.disarm,
    centerBonus: !!opts.centerBonus,
    meleeTarget: !!opts.meleeTarget,
    modifiers,
    ...school,
  });
}

/** Réserve affichée : « 4g3 +6 », « 4k3 +6 » en anglais (annexe 52.3). */
export function poolLabel(p: Pool, locale: Locale = "fr"): string {
  return `${formatPool(p.rolled, p.kept, locale)}${p.bonus ? ` ${p.bonus > 0 ? "+" : ""}${p.bonus}` : ""}`;
}

/** Manœuvres de la fiche, ou celles par défaut si la liste est vide. */
export function effectiveManeuvers(c: Character): readonly Maneuver[] {
  return c.maneuvers.length ? c.maneuvers : DEFAULT_MANEUVERS;
}

export function baseTN(a: ActionDef, opts: RollOptions): number | null | "opposed" {
  switch (a.tn) {
    case null: return null;
    case "opposed": return "opposed";
    case "target": return opts.targetTN;
    case "assessment": return assessmentTN(opts.opponentRank);
    // ND d'un sort : fixé par sa maîtrise (F.2) ; « Rester concentré » : 10, ou 5 + dégâts subis.
    default:
      if (a.kind === "spell") return a.tn;
      return a.id === CONCENTRATE_ACTION_ID ? concentrationTn(opts.damageTaken) : opts.tn;
  }
}

/** Augmentations annoncées : libres + manœuvres (coûts des techniques, augmentations gratuites réservées déduites). */
export function calledRaises(
  c: Character, a: ActionDef, opts: RollOptions, selection: Readonly<Record<string, number>>,
  effects: readonly ActiveEffect[] = [], selected?: ReadonlySet<string>, free = 0,
): number {
  if (a.kind === "spell") return opts.raises + opts.castRaises;
  if (!a.attack) return opts.raises;
  const m = maneuverPart(c, opts, selection, effects, selected);
  return opts.raises + m - Math.min(Math.max(0, free), m);
}

/** Augmentations des manœuvres annoncées, moins celles que les techniques réservent à une manœuvre. */
function maneuverPart(
  c: Character, opts: RollOptions, selection: Readonly<Record<string, number>>, effects: readonly ActiveEffect[], selected?: ReadonlySet<string>,
): number {
  return maneuverRaises(selection, effectiveManeuvers(c), { character: c, free: maneuverFreeRaises(effects, selected), costs: maneuverCosts(opts) });
}

/**
 * Attaque : augmentations gratuites (`free` : saisies et offertes par les techniques) qui paient les manœuvres annoncées,
 * sans monter le ND (annexe 66.1). Les autres jets gardent la règle B10 : les gratuites s'ajoutent après coup.
 */
export function freeCover(
  c: Character, a: ActionDef, opts: RollOptions, selection: Readonly<Record<string, number>>,
  effects: readonly ActiveEffect[] = [], selected?: ReadonlySet<string>, free = 0,
): number {
  if (!a.attack || a.kind === "spell") return 0;
  return Math.min(Math.max(0, free), maneuverPart(c, opts, selection, effects, selected));
}

/** Contexte du ND final : techniques cochées, compteurs et posture. */
export interface TnContext {
  effects?: readonly ActiveEffect[];
  selected?: ReadonlySet<string>;
  stacks?: Readonly<Record<string, number>>;
  ctx?: SchoolContext;
  /** Modification du ND par les techniques appliquées (`Pool.techTn`, Ide R1). */
  techTn?: number;
  /** Modification du ND par l'arme (`Pool.weaponTn` : yumi monté, dai-kyu à pied). */
  weaponTn?: number;
  /** Modification du ND par l'armure portée (`Pool.armorTn`, annexe E.5). */
  armorTn?: number;
  /** Augmentations gratuites converties en baisse du ND (F8). */
  freeToTn?: number;
  /** Augmentations gratuites disponibles : sur une attaque, elles paient d'abord les manœuvres (annexe 66.1). */
  free?: number;
}

/** ND de la cible : ND d'armure saisi, modifié par les techniques (Yoritomo R2) pour les attaques. */
export function targetBaseTN(c: Character, a: ActionDef, opts: RollOptions, stacks?: Readonly<Record<string, number>>): number | null | "opposed" {
  const b = baseTN(a, opts);
  return typeof b === "number" && a.tn === "target" && a.attack ? b + targetTnModifier(c, stacks) : b;
}

/** Pénalité de blessure de ce jet (0 si une technique cochée l'ignore). */
export function rollWoundPenalty(c: Character, t: TnContext = {}): number {
  return ignoresWoundPenalty(t.effects ?? [], t.selected) ? 0 : (woundState(c, t.ctx).penalty ?? 0);
}

export function finalTN(
  c: Character, a: ActionDef, opts: RollOptions, selection: Readonly<Record<string, number>>, active: readonly Modifier[] = [],
  t: TnContext = {},
): number | null | "opposed" {
  return targetNumber({
    base: targetBaseTN(c, a, opts, t.stacks),
    calledRaises: calledRaises(c, a, opts, selection, t.effects, t.selected, t.free),
    woundPenalty: rollWoundPenalty(c, t),
    modifier: modifierTN(active) + (t.techTn ?? 0) + (t.weaponTn ?? 0) + (t.armorTn ?? 0) - TN_PER_RAISE * (t.freeToTn ?? 0),
  });
}

/** Ce qu'un total noté à la main déclenche (annexe 62.2), formaté par `src/i18n` : une ligne de la liste « sert à la suite ». */
export type ManualUse =
  | { code: "initiative" }
  | { code: "attack"; tn: number }
  | { code: "damageDice"; dice: number; label: CoreText }
  | { code: "feint"; cap: number }
  | { code: "disarm" }
  | { code: "baseTn"; tn: number }
  | { code: "fullDefense" }
  | { code: "voidSpend" };

/**
 * Lignes « sert à la suite » d'un jet aux vrais dés : Initiative, attaques et Défense totale seulement (annexe 62.2).
 * `at` : ND final, ND de base quand un échec peut le rattraper (Akodo R5), dégâts liés, dépense de Vide cochée. Liste vide : pas de bloc.
 */
export function manualRollUses(c: Character, a: ActionDef, maneuvers: Readonly<Record<string, number>>, at: {
  tn: number | null | "opposed"; baseTn?: number; damage?: CoreText; voidSpent: boolean;
}): ManualUse[] {
  const uses: ManualUse[] = [];
  if (a.kind === "initiative") uses.push({ code: "initiative" });
  else if (a.fullDefense) uses.push({ code: "fullDefense" });
  else if (a.attack && typeof at.tn === "number") {
    uses.push({ code: "attack", tn: at.tn });
    const dice = maneuvers[DAMAGE_MANEUVER_ID] ?? 0;
    const disarm = (maneuvers[DISARM_MANEUVER_ID] ?? 0) > 0;
    if (disarm) uses.push({ code: "disarm" });
    else if (dice > 0 && at.damage) uses.push({ code: "damageDice", dice, label: at.damage });
    if (!disarm && (maneuvers[FEINT_MANEUVER_ID] ?? 0) > 0) uses.push({ code: "feint", cap: FEINT.capPerInsight * c.insightRank });
    if (at.baseTn !== undefined) uses.push({ code: "baseTn", tn: at.baseTn });
  }
  else return [];
  if (at.voidSpent) uses.push({ code: "voidSpend" });
  return uses;
}

