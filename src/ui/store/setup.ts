/**
 * Réglages du dernier jet, gardés par action (annexe 64.1) : relevés en quittant l'action ou en lançant,
 * repris au choix de l'action, effacés par « Réinitialiser ». Les dépenses (Vide, Agasha, Centre) n'en font pas partie.
 */
import { emphasisMatches, findSkill, focusOutcome, matchingEmphasis, modifiersOf, type ActionDef, type Character } from "@carnet/core";
import { DEFAULT_ROLL_OPTIONS, effectiveManeuvers } from "../rolls";
import type { RollSetup, SetupOption, UiState } from "./types";

const SETUP_OPTIONS: readonly SetupOption[] = [
  "tn", "raises", "free", "flat", "emphasis", "emphasisName", "calledZone", "quadruped",
  "meleeTarget", "freeToTn", "castRaises", "spellElement", "spellOptions",
];

/** ND choisi dans l'échelle : propre à l'action (compétences à ND fixe) ; ND d'armure, opposition, sorts : ailleurs. */
const ownsTn = (a: ActionDef): boolean => typeof a.tn === "number" && a.kind !== "spell";

/** Réglages actuels du lanceur, tels quels. */
export function captureSetup(ui: UiState): RollSetup {
  const opts = Object.fromEntries(SETUP_OPTIONS.map((k) => [k, ui.opts[k]])) as RollSetup["opts"];
  return { opts, maneuvers: ui.maneuvers, modifierToggles: ui.modifierToggles, techToggles: ui.techToggles, techInputs: ui.techInputs };
}

/** Réglages de l'action quittée enregistrés sous son identifiant (annexe 64.2, étape 1). */
export function rememberSetup(ui: UiState): UiState["rollSetups"] {
  return ui.selectedId ? { ...ui.rollSetups, [ui.selectedId]: captureSetup(ui) } : ui.rollSetups;
}

/** Valeurs par défaut d'une action, celles qu'elle prend sans dernier jet (Concentration comprise sur la Frappe, F10). */
export function defaultSetup(c: Character, ui: UiState, a: ActionDef): RollSetup {
  const skill = a.kind === "skill";
  const d = DEFAULT_ROLL_OPTIONS;
  return {
    opts: {
      tn: typeof a.tn === "number" ? a.tn : ui.opts.tn,
      raises: 0, free: a.id === "strike" && ui.focusGap !== null ? focusOutcome(c, ui.focusGap).freeRaises : 0, flat: 0,
      emphasis: skill && emphasisMatches(c, a.skill ?? "", a.emphasisHint),
      emphasisName: (skill && matchingEmphasis(c, a.skill ?? "", a.emphasisHint)) || "",
      calledZone: d.calledZone, quadruped: false, meleeTarget: false, freeToTn: false,
      castRaises: d.castRaises, spellElement: d.spellElement, spellOptions: d.spellOptions,
    },
    maneuvers: {}, modifierToggles: {}, techToggles: {}, techInputs: {},
  };
}

/**
 * Réglages gardés appliqués à l'action, sans ce qui est devenu impossible (64.2) : manœuvre retirée de la fiche,
 * bonus de jet supprimé, spécialisation effacée. Le ND hors échelle et le bonus fixe des dégâts restent ceux par défaut.
 */
export function restoreSetup(c: Character, a: ActionDef, saved: RollSetup, base: RollSetup): RollSetup {
  const maneuverIds = new Set(effectiveManeuvers(c).map((m) => m.id));
  const modifierIds = new Set(modifiersOf(c).map((m) => m.id));
  const emphases = findSkill(c, a.skill ?? "")?.emphases ?? [];
  const emphasisOk = saved.opts.emphasisName === "" || emphases.includes(saved.opts.emphasisName);
  return {
    opts: {
      ...saved.opts,
      tn: ownsTn(a) ? saved.opts.tn : base.opts.tn,
      flat: a.kind === "damage" ? base.opts.flat : saved.opts.flat,
      ...(emphasisOk ? {} : { emphasis: base.opts.emphasis, emphasisName: base.opts.emphasisName }),
    },
    maneuvers: Object.fromEntries(Object.entries(saved.maneuvers).filter(([id, n]) => n > 0 && maneuverIds.has(id))),
    modifierToggles: Object.fromEntries(Object.entries(saved.modifierToggles).filter(([id]) => modifierIds.has(id))),
    techToggles: saved.techToggles,
    techInputs: saved.techInputs,
  };
}

const truthy = <T,>(r: Readonly<Record<string, T>>): Record<string, T> => Object.fromEntries(Object.entries(r).filter(([, v]) => !!v));

/**
 * Forme comparable : ce qui ne compte pas pour l'action est retiré (ND hors échelle, bonus fixe des dégâts, cases à zéro,
 * bonus de jet remis dans leur état de départ).
 */
function comparable(c: Character, a: ActionDef, s: RollSetup): string {
  const always = new Map(modifiersOf(c).map((m) => [m.id, m.mode === "always"]));
  const toggles = Object.fromEntries(Object.entries(s.modifierToggles).filter(([id, on]) => always.get(id) !== on));
  const opts = { ...s.opts, spellOptions: truthy(s.opts.spellOptions), tn: ownsTn(a) ? s.opts.tn : 0, flat: a.kind === "damage" ? 0 : s.opts.flat };
  const sorted = (r: Readonly<Record<string, unknown>>) => Object.fromEntries(Object.entries(r).sort(([x], [y]) => x.localeCompare(y)));
  return JSON.stringify([
    sorted(opts), sorted(truthy(s.maneuvers)), sorted(toggles), sorted(truthy(s.techToggles)), sorted(truthy(s.techInputs)),
  ]);
}

export const sameSetup = (c: Character, a: ActionDef, x: RollSetup, y: RollSetup): boolean => comparable(c, a, x) === comparable(c, a, y);

/** Étiquette « dernier jet » : réglages repris, pas encore modifiés (64.3). */
export const keptShown = (c: Character, ui: UiState, a: ActionDef): boolean => !!ui.keptSetup && sameSetup(c, a, captureSetup(ui), ui.keptSetup);

/** « Réinitialiser » utile : un réglage diffère des valeurs par défaut, ND d'armure cible compris sur une attaque (64.3). */
export const resetAvailable = (c: Character, ui: UiState, a: ActionDef): boolean =>
  !sameSetup(c, a, captureSetup(ui), defaultSetup(c, ui, a)) || (!!a.attack && ui.opts.targetTN !== DEFAULT_ROLL_OPTIONS.targetTN);

/** Lanceur remis aux valeurs par défaut de l'action, entrée gardée supprimée ; ND cible à 20 sur une attaque (64.2). */
export function resetSetup(c: Character, ui: UiState, a: ActionDef): UiState {
  const base = defaultSetup(c, ui, a);
  const rollSetups = Object.fromEntries(Object.entries(ui.rollSetups).filter(([id]) => id !== a.id));
  return {
    ...ui,
    opts: {
      ...ui.opts, ...base.opts,
      tn: ownsTn(a) ? base.opts.tn : ui.opts.tn,
      flat: a.kind === "damage" ? ui.opts.flat : base.opts.flat,
      ...(a.attack ? { targetTN: DEFAULT_ROLL_OPTIONS.targetTN } : {}),
    },
    maneuvers: base.maneuvers, modifierToggles: base.modifierToggles, techToggles: base.techToggles, techInputs: base.techInputs,
    rollSetups, keptSetup: null,
  };
}
