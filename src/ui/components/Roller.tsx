import { useRef, useState } from "react";
import {
  applicableModifiers, armorRollTn, bowStrength, DAMAGE_MANEUVER_ID, describeEffect, focusOutcome, opposedMargin, opposedVerdict, stanceRestriction, woundEffectNote, describeModifier, effectOn, findSkill, fullDefenseBonus, maneuverCost, maneuverFreeRaises, modifierTN,
  formatDR, isRanged, isSimpleAttack, isSocialSkill, meditationVoidPoints, poolStats, rollDice, schoolContext, schoolReminders, verdict, voidMultiplier,
  castTime, castTimeLabel, concentrationTn, schoolOf, schoolRankOf, slotFor, spellCast, spellOptions, spellRaises, spellRestriction, SPELL_RINGS, spellSlotNeed, spellSlots,
  voidPointBonus, voidSpendBonus, voidSpendOption, woundState, type Spell, type SpellAction, type SpellRing, type SpellSlotKey,
  type ActionDef, type ActiveEffect, type Character, type CoreText, type Pool, type RollResult,
} from "@carnet/core";
import type { SpellOption } from "../../rules/ecoles";
import { CALLED_ZONES, CENTER_BONUS, CONCENTRATE_ACTION_ID, MEDITATE_ACTION_ID, MELEE_TARGET_PENALTY, SPELL_CONCENTRATION, TN_PER_RAISE, TN_SCALE, type CalledZone } from "../../rules/l5r4e";
import { useCoreText, useLocale, useT, type Locale, type Messages } from "../../i18n";
import { useCatalog } from "../../i18n/catalog";
import { actionSkillLabel, DICE_LETTER, formatPool, maneuverText, pct } from "../format";
import {
  activeModifiers, calledRaises, contextOf, freeCover, DEFAULT_ROLL_OPTIONS, effectiveManeuvers, finalTN, isActive, isUnskilled, maneuverCosts, manualRollUses, poolFor, rollWoundPenalty,
  selectedKeys, targetBaseTN, toPoolAction, uiRollStance, type ManualUse, type RollOptions,
} from "../rolls";
import { currentActions, selectedAction, useCharacter, useStore, type RollRecord } from "../store";
import { spendRollCosts } from "../store/roll";
import { keptShown, resetAvailable } from "../store/setup";
import { RichSelect, RingOption } from "./RichSelect";
import { NumberField } from "./fields";
import { Chevron, D6Icon, ResetIcon } from "./icons";
import { Stepper } from "./Stepper";

/** Notes d'arme affichées sous la réserve : force de l'arc, Désarmement. */
const WEAPON_NOTES = new Set<CoreText["key"]>(["pool.bowCapped", "pool.bowMastery", "pool.disarm"]);

/** « Augmentation des dégâts ×2 », « Feinte » : manœuvres annoncées d'un jet. */
const maneuverLabel = (x: RollRecord["maneuvers"][number], rules: Messages["rules"]) => {
  const { name } = maneuverText(x.maneuver, rules);
  return x.maneuver.stackable ? `${name} ×${x.count}` : name;
};

/** Point de rupture mobile (HANDOFF §7), identique à styles.css. */
const MOBILE_QUERY = "(max-width: 720px)";

/** Titre « Actions » de la liste, qui reçoit le focus après « Fin du round » (annexe 65.1). */
export const ACTIONS_TITLE_ID = "aid-actions-title";

/** `onToast` : message bref affiché hors du lanceur (feuille mobile fermée par « Fin du round »). */
export function Roller({ onToast }: { onToast?: (text: string) => void } = {}) {
  const { state, dispatch, rng } = useStore();
  const t = useT();
  const r = t.roller;
  const ct = useCoreText();
  const cat = useCatalog();
  const { locale } = useLocale();
  const c = useCharacter();
  const { ui } = state;
  const a = selectedAction(c, ui);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const lastRoll = ui.lastRoll;

  const context = ui.situation === "combat" ? t.rules.combatSubs[ui.sub] : t.rules.situations[ui.situation];
  // Le contexte seul : le bouton « Dés du Carnet » est passé dans le pied, au-dessus de Lancer (annexe 68.1).
  const head = (
    <div className="rhead">
      <div className="label">{context}</div>
    </div>
  );

  if (!a) return <>{head}<p className="muted">{r.chooseAction}</p></>;

  const { opts } = ui;
  const ctx = schoolContext({ ...contextOf(ui), emphasis: opts.emphasisName });
  const pa = toPoolAction(a, opts);
  const selected = selectedKeys(ui.techToggles);
  const stance = uiRollStance(ui);
  const duel = ui.situation === "combat" && ui.sub === "duel";
  // Bonus de Centre (F1) : au round qui suit le Centre, sur un seul jet.
  const centerOffered = ui.situation === "combat" && !duel && ui.centerLastRound && !ui.centerBonusUsed && a.kind !== "damage" && a.kind !== "spellDamage";
  const active = activeModifiers(c, a, ui.modifierToggles, stance);
  const pool = poolFor(c, a, { ...opts, centerBonus: centerOffered && opts.centerBonus }, stance, active, {
    mounted: ui.mounted, centerLastRound: ui.centerLastRound, selected, inputs: ui.techInputs, assessmentWon: duel && ui.assessmentWon,
  });
  const effects = [...(pool.applied ?? []), ...(pool.optional ?? [])];
  const bonusFree = pool.canRaise ? (pool.freeRaises ?? 0) : 0;
  const totalFree = opts.free + bonusFree;
  // Attaque : les gratuites paient d'abord les manœuvres annoncées (annexe 66.1) ; le reste s'applique après coup.
  const covered = pool.canRaise ? freeCover(c, a, opts, ui.maneuvers, effects, selected, totalFree) : 0;
  const leftFree = totalFree - covered;
  // Augmentations gratuites restantes converties en baisse du ND (F8).
  const tnOffered = pool.canRaise && leftFree > 0 && (a.tn === "target" || a.tn === "assessment" || typeof a.tn === "number");
  const freeToTn = opts.freeToTn && tnOffered ? leftFree : 0;
  const tnContext = {
    effects, selected, stacks: ui.stacks, ctx, techTn: pool.techTn, weaponTn: pool.weaponTn, armorTn: pool.armorTn, freeToTn, free: pool.canRaise ? totalFree : 0,
  };
  const bonuses = applicableModifiers(c, toPoolAction(a), stance);
  const bonusTN = modifierTN(active) + (pool.techTn ?? 0);
  const restriction = ui.situation === "combat" ? stanceRestriction(pa, { stance: ui.stance, mounted: ui.mounted, sub: ui.sub }) : null;
  const ranged = pa.kind === "skill" && !!pa.attack && !!pa.weapon && isRanged(pa.weapon);
  const woundNote = woundEffectNote(woundState(c, ctx).label);
  const set = (patch: Partial<RollOptions>) => dispatch({ type: "option", patch });
  const ws = woundState(c, ctx);
  const penalty = rollWoundPenalty(c, tnContext);
  const base = targetBaseTN(c, a, opts, ui.stacks);
  const tn = finalTN(c, a, opts, ui.maneuvers, active, tnContext);
  const raises = pool.canRaise ? calledRaises(c, a, opts, ui.maneuvers, effects, selected, totalFree) : 0;
  const vm = voidMultiplier(c);
  const perVoid = voidPointBonus(c, pa, ctx);
  // Dégâts : un seul point de Vide, au katana seulement (C2).
  const spend = pa.kind === "damage" ? undefined : voidSpendOption(c, pa);
  const weaponTn = pool.weaponTn ?? 0;
  const spendDice = spend && voidSpendBonus(c, spend, pa, ctx);
  const chips = (pool.applied ?? []).filter((e) => e.kind === "roll" || e.kind === "maneuver");
  const social = pa.kind === "skill" && !pa.attack && (ui.situation === "court" || isSocialSkill(pa.skill));
  const reminders = a.kind === "damage" ? schoolReminders(c, ["damage"]) : social ? schoolReminders(c, ["social"]) : [];
  const unskilled = isUnskilled(c, a);
  const emphasisOffered = a.kind === "skill" && pool.canRaise;
  const emphases = (findSkill(c, a.skill ?? "")?.emphases ?? []).filter((e) => e.trim() !== "");
  const unlimited = !!pool.unlimitedRaises;
  const mastery = pool.explodeOn === 9 ? pool.notes.find((n) => n.key === "pool.explode") : undefined;
  const stats = pool.rolled > 0 ? poolStats(pool, { emphasis: opts.emphasis && emphasisOffered, flatBonus: opts.flat }) : null;

  const baseTn = typeof tn === "number" ? tn - TN_PER_RAISE * raises : undefined;
  // Bilan commun à « Lancer » et à « Noter le résultat » (annexe 62.4).
  const record = (result: RollResult, manual = false) => {
    const baseSuccess = baseTn !== undefined && typeof tn === "number"
      && verdict(c, toPoolAction(a), ctx, result.total, tn, baseTn) === "baseSuccess";
    dispatch({ type: "rolled", result, tn, raises, free: freeToTn ? 0 : leftFree, baseTn, baseSuccess, ...(manual ? { manual } : {}) });
  };
  const roll = () => record(rollDice(pool, { emphasis: opts.emphasis && emphasisOffered, flatBonus: opts.flat }, rng));
  const note = (total: number) => record({ dice: [], total }, true);
  // Lanceur masqué : ce qu'un total noté déclenchera ; un échec au ND de base n'est rattrapé qu'avec Akodo R5.
  const manualUses = ui.showDiceRoller ? [] : manualRollUses(c, a, ui.maneuvers, {
    tn,
    baseTn: raises > 0 && baseTn !== undefined && typeof tn === "number" && verdict(c, pa, ctx, baseTn, tn, baseTn) === "baseSuccess" ? baseTn : undefined,
    damage: currentActions(c, ui).find((x) => x.parent === a.id)?.label,
    voidSpent: (spendRollCosts(state, c, a).character?.voidPoints ?? c.voidPoints) < c.voidPoints,
  });
  const here = lastRoll && lastRoll.actionId === a.id ? lastRoll : null;
  // Augm. gratuites : visibles sur une attaque (la Frappe du duel et ses gratuites de Concentration comprises), sinon sous Plus d'options (annexe 66.2).
  const freeShown = !!a.attack;
  const moreOpen = ui.rollerMore;
  const moreTags = [
    pool.canRaise && !freeShown && opts.free > 0 && r.more.tags.free(opts.free),
    opts.flat !== 0 && r.more.tags.flat(opts.flat),
    emphasisOffered && opts.emphasis && r.more.tags.emphasis(opts.emphasisName),
    ...bonuses.filter((m) => isActive(m, ui.modifierToggles)).map((m) => m.name),
    ranged && opts.meleeTarget && r.meleeTarget,
    tnOffered && opts.freeToTn && r.more.tags.freeToTn,
  ].filter((x): x is string => typeof x === "string" && x !== "");

  return (
    <>
      <div className="sheet-head">
        <span className="grip" />
        <button type="button" className="close" aria-label={t.common.close} onClick={() => dispatch({ type: "closeSheet" })}>×</button>
      </div>
      {head}
      {/* Nom de l'action, « dernier jet » et Réinitialiser (lot 64, annexe 64.3). */}
      <div className="rtitle">
        <h2 ref={titleRef} tabIndex={-1}>{ct(a.label)}</h2>
        <span className="rkeep">
          {keptShown(c, ui, a) && <span className="tag" title={r.keep.title}>{r.keep.tag}</span>}
          <button
            type="button" className="resetbtn" disabled={!resetAvailable(c, ui, a)} aria-label={r.keep.resetLabel(ct(a.label))}
            onClick={() => {
              dispatch({ type: "resetRoll" });
              // Le bouton se désactive : le focus passe au titre.
              titleRef.current?.focus();
            }}
          ><ResetIcon />{r.keep.reset}</button>
        </span>
      </div>
      {restriction && (
        <div className="hint" data-testid="stance-restriction" style={{ color: "var(--danger)", marginTop: 0 }}>
          {ct(restriction)} {r.gmMayAllow}
        </div>
      )}
      {woundNote && <div className="hint" data-testid="wound-note" style={{ color: "var(--danger)", marginTop: 0 }}>{ct(woundNote)}</div>}
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
        <span className="poolbig" data-testid="pool">{formatPool(pool.rolled, pool.kept, locale)}</span>
        <span className="muted" style={{ fontSize: 13 }}>{poolOrigin(c, a, opts, t, locale)}{pool.bonus ? r.poolBonus(pool.bonus) : ""}</span>
      </div>
      {/* Augmentations de dégâts de l'attaque, seule source de dés lancés en plus (annexe J.9). */}
      {opts.extraRolled > 0 && (
        <div className="tchips" data-testid="attack-raises">
          <span className="tchip">{r.attackRaisesChip(formatPool(opts.extraRolled, 0, locale))}</span>
          <button type="button" className="btn sm" onClick={() => set({ extraRolled: 0 })}>{r.remove}</button>
        </div>
      )}
      {chips.length > 0 && (
        <div className="tchips" data-testid="tech-chips">
          {chips.map((e) => (
            <span key={e.key} className={`tchip${e.mastery ? " mastery" : ""}`} title={cat.effect(e).technique}>
              {e.mastery && <b className="tag">{r.mastery}</b>}{ct(describeEffect(e, c, ui.techInputs[e.key]))} · {e.source}
            </span>
          ))}
        </div>
      )}
      {stats && (
        <div className="statline">
          <span>{r.min} <b>{stats.min}</b></span>
          <span>{r.mean} <b>{Math.round(stats.mean)}</b></span>
          <span>{r.max} <b>{stats.max}{stats.open ? "+" : ""}</b>{pool.explodeOn === 9 && <> <span className="tag" title={r.explodesOn9}>9+</span></>}</span>
          {typeof tn === "number" && <span className="ch">{r.success} <b data-testid="chance">{pct(stats.chance(tn), locale)}</b></span>}
        </div>
      )}
      {mastery && <div className="hint" data-testid="mastery" style={{ color: "var(--accent-ink)" }}>{ct(mastery)}.</div>}
      {pool.notes.filter((n) => WEAPON_NOTES.has(n.key)).map((n) => (
        <div key={n.key} className="hint" data-testid="weapon-note" style={{ color: "var(--accent-ink)" }}>{ct(n)}.</div>
      ))}
      {armorRollTn(c, pa, ui.mounted).notes.map((n) => <div key={n.key} className="hint" data-testid="armor-note">{ct(n)}.</div>)}
      {pool.warnings?.map((w) => <div key={w.key} className="hint" data-testid="weapon-warning" style={{ color: "var(--danger)" }}>{ct(w)}</div>)}
      {!pool.canRaise && a.kind === "skill" && <div className="hint" style={{ color: "var(--danger)" }}>{r.unskilled}</div>}

      <div className="opts">
        <TnField action={a} opts={opts} set={set} />
        {/* Attaque : Augm. gratuites à côté du ND cible, les annonces passent par les manœuvres (annexe 66.1). */}
        {pool.canRaise && !a.attack && <Stepper label={r.raises} min={0} value={opts.raises} onChange={(n) => set({ raises: n })} />}
        {pool.canRaise && freeShown && <Stepper label={r.freeRaises(bonusFree)} min={0} value={opts.free} onChange={(n) => set({ free: n })} />}
      </div>

      {/* Sort : après le ND et les augmentations (annexe F.5). */}
      {(a.kind === "spell" || a.kind === "spellDamage") && a.spell && <SpellPanel action={a} spell={a.spell} />}

      <div className="grid" style={{ gap: 6, marginBottom: 12 }}>
        {!pool.voidBlocked && (
          <label className="chk">
            <input type="checkbox" checked={opts.voidPoint} disabled={c.voidPoints < 1 && !opts.voidPoint} onChange={(e) => set({ voidPoint: e.target.checked })} />
            {" "}{pool.katanaVoid
              ? r.voidKatana(formatPool(perVoid.rolled * vm, perVoid.kept * vm, locale))
              : r.voidSpendOne(formatPool(perVoid.rolled * vm, perVoid.kept * vm, locale))}
            {" "}<span className="muted">{r.left(c.voidPoints)}</span>
          </label>
        )}
        {spend && spendDice && (
          <label className="chk">
            <input
              type="checkbox" checked={opts.voidSpend} disabled={c.voidPoints < spend.points && !opts.voidSpend}
              onChange={(e) => set({ voidSpend: e.target.checked })}
            />
            {" "}{r.voidSpend(spend.points, formatPool(spendDice.rolled * vm, spendDice.kept * vm, locale))} <span className="muted">· {spend.source}</span>
          </label>
        )}
        {unskilled && (
          <label className="chk">
            <input type="checkbox" checked={opts.voidSkill} disabled={c.voidPoints < 1 && !opts.voidSkill} onChange={(e) => set({ voidSkill: e.target.checked })} />
            {" "}{r.voidSkill(a.skill ?? "")}
          </label>
        )}
        {centerOffered && (
          <label className="chk">
            <input type="checkbox" checked={opts.centerBonus} onChange={(e) => set({ centerBonus: e.target.checked })} />
            {" "}{r.centerBonus} <span className="muted">{r.centerBonusDetail(formatPool(CENTER_BONUS.rolled, CENTER_BONUS.kept, locale), c.voidRing)}</span>
          </label>
        )}
        {duel && a.id === "assess" && (
          <label className="chk">
            <input type="checkbox" checked={ui.assessmentWon} onChange={(e) => dispatch({ type: "assessmentWon", on: e.target.checked })} />
            {" "}{r.assessmentWon} <span className="muted">{r.assessmentWonDetail}</span>
          </label>
        )}
        {duel && a.id === "focus" && <FocusGap />}
      </div>

      {(pool.optional?.length ?? 0) > 0 && <TechniqueOptions effects={pool.optional ?? []} />}

      {a.attack && pool.canRaise && <ManeuverPicker effects={effects} />}

      {reminders.length > 0 && (
        <div data-testid="school-reminders">
          {reminders.map((e) => (
            <div key={e.key} className="hint" style={{ color: "var(--accent-ink)" }}>{r.reminder(cat.effect(e).technique, e.source, cat.reminder(e, c))}</div>
          ))}
        </div>
      )}

      {unlimited && <div className="hint" style={{ color: "var(--accent-ink)" }}>{r.unlimited}</div>}
      {raises > 0 && (
        <div className="tnline" style={{ marginTop: 10, color: !unlimited && raises > c.voidRing ? "var(--warn)" : undefined }}>
          <span>{r.calledRaises}</span>
          <span className="mono"><b>{raises}</b>{unlimited ? "" : r.raisesMax(c.voidRing)}{!unlimited && raises > c.voidRing ? r.overVoid : ""}</span>
        </div>
      )}
      {tn === "opposed" && (
        <div className="tnline" style={{ marginTop: 10 }}>
          <span>{raises > 0 ? <>{r.beatBy} <b data-testid="opposed-margin">{opposedMargin(raises)}</b></> : r.beatTotal}</span>
          <label className="mono" style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <span className="muted" style={{ fontFamily: "var(--f-body)", fontSize: 13 }}>{r.opponentTotal}</span>
            <input
              className="in mono" type="number" min={0} style={{ width: 72 }} aria-label={r.opponentTotal}
              value={opts.opponentTotal ?? ""}
              onChange={(e) => set({ opponentTotal: e.target.value === "" ? null : Math.max(0, Math.trunc(Number(e.target.value)) || 0) })}
            />
          </label>
        </div>
      )}
      {freeToTn > 0 && typeof tn === "number" && <div className="hint">{r.freeDeducted(freeToTn, TN_PER_RAISE * freeToTn)}</div>}
      {ws.penalty === null && <div className="hint" style={{ color: "var(--danger)" }}>{r.outOfCombat}</div>}
      {a.id === MEDITATE_ACTION_ID && <MeditationSuccess />}
      {a.kind === "spell" && !ui.showDiceRoller && <SpellCastLine action={a} manual />}

      {/* Réglages rares repliés, valeurs actives en étiquettes (lot 66, annexe 66.2). */}
      <div className="more" data-testid="roller-more">
        <div className="more-head">
          <span className="label">{r.more.title}</span>
          {moreTags.map((tag) => <span key={tag} className="tag">{tag}</span>)}
          <button
            type="button" className="fold" aria-expanded={moreOpen} aria-controls="roll-more" aria-label={r.more.label(!!a.attack)}
            onClick={() => dispatch({ type: "panel", panel: "rollerMore", open: !moreOpen })}
          ><Chevron /></button>
        </div>
        <div className="more-body" id="roll-more" hidden={!moreOpen}>
          <div className="opts">
            {pool.canRaise && !freeShown && <Stepper label={r.freeRaises(bonusFree)} min={0} value={opts.free} onChange={(n) => set({ free: n })} />}
            <Stepper label={r.flat} value={opts.flat} onChange={(n) => set({ flat: n })} />
          </div>
            {emphasisOffered && emphases.length > 0 && (
              <label className="field">
                <span className="label">{r.emphasisSelect}</span>
                <RichSelect variant="ligne" value={opts.emphasisName} onChange={(v) => set({ emphasisName: v, emphasis: v !== "" })}>
                  <option value="">{r.none}</option>
                  {emphases.map((e) => <option key={e} value={e}>{e}</option>)}
                </RichSelect>
              </label>
            )}
            {emphasisOffered && !emphases.length && (
              <label className="chk">
                <input type="checkbox" checked={opts.emphasis} onChange={(e) => set({ emphasis: e.target.checked })} />
                {" "}{r.emphasisCheck} {a.emphasisHint && <span className="muted">({a.emphasisHint})</span>}
              </label>
            )}
            {ranged && (
              <label className="chk">
                <input type="checkbox" checked={opts.meleeTarget} onChange={(e) => set({ meleeTarget: e.target.checked })} />
                {" "}{r.meleeTarget} <span className="muted">{r.meleePenalty(MELEE_TARGET_PENALTY)}</span>
              </label>
            )}
            {tnOffered && (
              <label className="chk">
                <input type="checkbox" checked={opts.freeToTn} onChange={(e) => set({ freeToTn: e.target.checked })} />
                {" "}{r.freeToTn} <span className="muted">{r.freeToTnDetail(TN_PER_RAISE * leftFree)}</span>
              </label>
            )}
          {bonuses.length > 0 && (
            <div className="grid bonuses" style={{ gap: 6 }}>
              <div className="label">{r.bonuses} <span style={{ textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>{r.bonusesDetail}</span></div>
              {bonuses.map((m) => (
                <label key={m.id} className="chk">
                  <input
                    type="checkbox" checked={isActive(m, ui.modifierToggles)}
                    onChange={(e) => dispatch({ type: "toggleModifier", id: m.id, on: e.target.checked })}
                  />
                  {" "}{m.name} <span className="muted">· {ct(describeModifier(m))}{m.mode === "optional" ? r.situational : ""}</span>
                </label>
              ))}
            </div>
          )}

          <ManualLine pool={pool} emphasis={opts.emphasis && emphasisOffered} flat={opts.flat} free={bonusFree} />
          {typeof tn === "number" && typeof base === "number" && (
            <div className="tnline">
              <span>{r.finalTn}</span>
              <span className="mono">
                <b style={{ fontSize: 18 }} data-testid="final-tn">{tn}</b>{" "}
                <span className="muted">{r.tnBreakdown({ base, raises: TN_PER_RAISE * raises, penalty, bonus: bonusTN, bow: weaponTn, armor: pool.armorTn ?? 0 })}</span>
              </span>
            </div>
          )}
          {a.attack && pool.canRaise && <ManeuverNotes />}
        </div>
      </div>

      {/* Détail du résultat qui ne tient pas dans le pied (annexe 65.1). */}
      {here && <RollDetails roll={here} />}
      {ui.showDiceRoller && here && a.kind === "spell" && <SpellCastLine action={a} />}
      {ui.history.length > 0 && (
        <div className="hist">
          <span className="label">{r.history}</span>
          {ui.history.slice(0, HISTORY_SHOWN).map((h, i) => (
            <div key={i}>
              <span>{ct(h.label)}</span>
              <span className="mono">
                {h.total}{typeof h.tn === "number" ? (h.total >= h.tn ? " ✓" : " ✗") : ""}
                {h.manual && <span className="mt" role="img" aria-label={r.manualRoll.tag}>✎</span>}
              </span>
            </div>
          ))}
        </div>
      )}
      {manualUses.length > 0 && <ManualUses uses={manualUses} />}
      <RollBar
        key={a.id} action={a} tn={tn} pool={formatPool(pool.rolled, pool.kept, locale)}
        manual={manualUses.length > 0} onRoll={roll} onNote={note} onToast={onToast}
      />
    </>
  );
}

/** Méditation réussie (annexe E.6) : points de Vide rendus, plafonnés à l'Anneau de Vide ; rien en consultation. */
function MeditationSuccess() {
  const { state, dispatch } = useStore();
  const r = useT().roller;
  const c = useCharacter();
  const points = meditationVoidPoints(c);
  const full = c.voidPoints >= c.voidRing;
  return (
    <div className="tnline" style={{ marginTop: 10 }}>
      <span className="muted">{r.meditationVoid(c.voidPoints, c.voidRing, full)}</span>
      {state.mode !== "readonly" && (
        <button type="button" className="btn sm accent" disabled={full} onClick={() => dispatch({ type: "meditate" })}>
          {r.meditationSuccess(points)}
        </button>
      )}
    </div>
  );
}

/** Concentration en duel (F10) : écart saisi → qui frappe en premier, augmentations gratuites pour la Frappe. */
function FocusGap() {
  const { state, dispatch } = useStore();
  const r = useT().roller;
  const c = useCharacter();
  const gap = state.ui.focusGap;
  const outcome = gap === null ? null : focusOutcome(c, gap);
  return (
    <div>
      <label className="field" style={{ maxWidth: 260 }}>
        <span className="label">{r.focusGap}</span>
        <input
          className="in mono" type="number" min={0} aria-label={r.focusGapShort} value={gap ?? ""}
          onChange={(e) => dispatch({ type: "focusGap", gap: e.target.value === "" ? null : Math.max(0, Math.trunc(Number(e.target.value)) || 0) })}
        />
      </label>
      {outcome && (
        <div className="hint" data-testid="focus-outcome" style={{ color: outcome.first ? "var(--accent-ink)" : undefined }}>
          {outcome.first
            ? r.focusFirst(outcome.freeRaises)
            : r.focusSimultaneous(outcome.threshold)}
        </div>
      )}
    </div>
  );
}

/** Règles de relance pour jouer avec de vrais dés (HANDOFF §6.2). */
function ManualLine({ pool, emphasis, flat, free }: { pool: Pool; emphasis: boolean; flat: number; free: number }) {
  const r = useT().roller;
  const nine = pool.explodeOn === 9;
  const add = pool.bonus + flat;
  const tenDice = pool.notes.some((n) => n.key === "pool.tenDice");
  return (
    <div className="manual" data-testid="manual">
      {pool.explodes
        ? <>{r.explodeBefore}<b>{r.explodeOn(nine)}</b>{r.explodeAfter(nine)}</>
        : r.noExplode}
      {emphasis && <> {r.emphasisReroll}<b>1</b>.</>}
      {add !== 0 && <> {r.addBefore}<b>{add > 0 ? "+" : ""}{add}</b>{r.addAfter(tenDice)}</>}
      {free > 0 && <> <b>{free}</b>{r.freeAfter}</>}
    </div>
  );
}

/** Origine de la réserve, en clair. */
function poolOrigin(c: Character, a: ActionDef, opts: RollOptions, t: Messages, locale: Locale): string {
  const o = t.roller.origin;
  const traits = t.rules.traits;
  const extra = opts.extraRolled ? o.extraDice(opts.extraRolled) : "";
  switch (a.kind) {
    case "skill": {
      const trait = a.trait ?? "agility";
      const value = trait === "void" ? c.voidRing : c.traits[trait];
      return `${actionSkillLabel(c, a.skill ?? "", locale)} ${findSkill(c, a.skill ?? "")?.rank ?? 0} + ${traits[trait]} ${value}${extra}`;
    }
    case "trait": return `${o.pureTrait(traits[a.trait ?? "stamina"])}${extra}`;
    case "damage": {
      // Force effective de l'arc : plafonnée par la Force, +1 avec Kyujutsu 7 (annexe E.2 C11).
      const bow = a.weapon && isRanged(a.weapon) ? o.bow(bowStrength(c, a.weapon)) : null;
      return `${bow ?? o.strength(c.traits.strength)} + ${o.dr(formatDR(a.dr ?? "", DICE_LETTER[locale]))}${extra}`;
    }
    case "spell": {
      // « Feu 3 + rang 1 + affinité 1 » (annexe F.5).
      const cast = spellCast(c, toPoolAction(a, opts) as SpellAction);
      const parts = [`${t.rules.elements[cast.ring]} ${cast.ringValue}`, o.schoolRank(schoolRankOf(c))];
      if (cast.affinity) parts.push(o.affinity);
      const minus = cast.deficiency ? o.deficiency : "";
      return `${parts.join(" + ")}${minus}${cast.rolled ? o.schoolDice(cast.rolled) : ""}${extra}`;
    }
    case "spellDamage": return `${o.dr(formatDR(a.spell?.damage ?? "", DICE_LETTER[locale]))}${extra}`;
    default: return `${o.initiative(c.insightRank, c.traits.reflexes)}${extra}`;
  }
}

const slotName = (k: SpellSlotKey, t: Messages) => (k === "free" ? t.roller.freeSlot : t.rules.elements[k]);

/** Ligne « Emplacement : Feu 2/3 » (« libre 1/2 » si l'élément est épuisé, « aucun emplacement » en rouge), F.5. */
function SlotLine({ action: a }: { action: ActionDef }) {
  const { state } = useStore();
  const t = useT();
  const r = t.roller;
  const c = useCharacter();
  const need = spellSlotNeed(c, toPoolAction(a, state.ui.opts) as SpellAction);
  const key = slotFor(c, need.ring);
  const slot = key && spellSlots(c)[key];
  return (
    <div className="tnline" data-testid="spell-slot" style={{ margin: 0, color: slot ? undefined : "var(--danger)" }}>
      <span>{r.slot}</span>
      <span>
        {slot && key
          ? <><b>{slotName(key, t)}</b> <span className="mono">{slot.left}/{slot.max}</span>{need.count > 1 ? r.slotCount(need.count) : ""}</>
          : r.noSlot}
      </span>
    </div>
  );
}

/**
 * Lancer d'un sort et ses emplacements (F.5) : avec le lanceur de dés, dépensés au lancer ; aux vrais dés,
 * boutons Réussi et Raté. Un sort réussi puis interrompu rend ses emplacements (« Annuler (interrompu) »).
 */
function SpellCastLine({ action: a, manual = false }: { action: ActionDef; manual?: boolean }) {
  const { state, dispatch } = useStore();
  const t = useT();
  const r = t.roller;
  const cast = state.ui.spellCast?.actionId === a.id ? state.ui.spellCast : null;
  const readonly = state.mode === "readonly";
  const spent = cast && cast.slots.length > 0
    ? r.slotsSpent(manual, cast.success, cast.slots.map((k) => slotName(k, t)).join(", "))
    : cast ? r.noSlotSpent : null;
  if (manual && readonly && !spent) return null;
  return (
    <div className="spellmanual" data-testid="spell-cast">
      {manual && <span className="muted">{r.realDice}</span>}
      {manual && !readonly && (
        <>
          <button type="button" className="btn sm accent" onClick={() => dispatch({ type: "castSpell", success: true })}>{r.succeeded}</button>
          <button type="button" className="btn sm" onClick={() => dispatch({ type: "castSpell", success: false })}>{r.failed}</button>
        </>
      )}
      {spent && <span className="spelldone" data-testid="spell-spent">{spent}</span>}
      {cast?.success && cast.slots.length > 0 && (
        <button type="button" className="btn sm" onClick={() => dispatch({ type: "cancelCast" })}>{r.cancelInterrupted}</button>
      )}
    </div>
  );
}

/** Cases de l'école utiles à ce jet : jet de sort (dés, augmentations, affinité) ou dégâts du sort. */
const forSpellRoll = (o: SpellOption) =>
  o.rolled !== undefined || o.freeRaises !== undefined || o.extraAffinity !== undefined || o.extraSlot !== undefined;
const forSpellDamage = (o: SpellOption) => o.damageRolled !== undefined || o.damageKept !== undefined || o.damageFlat !== undefined;

function optionEffect(o: SpellOption, c: Character, t: Messages, locale: Locale): string {
  const r = t.roller;
  if (o.extraAffinity) return r.option.affinity(t.rules.elements[o.extraAffinity]);
  if (o.extraSlot) return r.option.extraSlot(o.extraSlot);
  if (o.freeRaises) return r.option.freeRaises(o.freeRaises);
  if (o.rolled) return `+${formatPool(o.rolled, 0, locale)}`;
  if (o.damageFlat === "schoolRank") return r.option.damage(`+${schoolRankOf(c)}`);
  return r.option.damage(`+${formatPool(o.damageRolled ?? 0, o.damageKept ?? 0, locale)}`);
}

/** Lanceur d'un sort (annexe F.5) : élément, autre Anneau, cases de l'école, temps d'incantation, rappels. */
function SpellPanel({ action: a, spell }: { action: ActionDef; spell: Spell }) {
  const { state, dispatch } = useStore();
  const { locale } = useLocale();
  const t = useT();
  const r = t.roller;
  const ct = useCoreText();
  const cat = useCatalog();
  const c = useCharacter();
  const { opts } = state.ui;
  const school = schoolOf(c);
  const set = (patch: Partial<RollOptions>) => dispatch({ type: "option", patch });
  const damage = a.kind === "spellDamage";
  const options = spellOptions(c).filter(damage ? forSpellDamage : forSpellRoll);
  const checkboxes = options.length > 0 && (
    <div className="grid" style={{ gap: 6 }} role="group" aria-label={r.schoolOptions}>
      {options.map((o) => (
        <label key={o.id} className="chk">
          <input type="checkbox" checked={!!opts.spellOptions[o.id]} onChange={(e) => set({ spellOptions: { ...opts.spellOptions, [o.id]: e.target.checked } })} />
          {" "}{school ? cat.spellOption(school, o) : o.label} <span className="muted">· {optionEffect(o, c, t, locale)}</span>
        </label>
      ))}
    </div>
  );
  if (damage) return <div className="spellbox" data-testid="spell-panel">{checkboxes}</div>;

  const pa = toPoolAction(a, opts) as SpellAction;
  const cast = spellCast(c, pa);
  const restriction = spellRestriction(c, spell, cast.element, pa.options);
  const raises = spellRaises(spell);
  const time = castTime(spell.mastery, opts.castRaises);
  const otherRings = SPELL_RINGS.filter((ring) => ring !== cast.element);
  return (
    <div className="spellbox" data-testid="spell-panel">
      {restriction && (
        <div className="hint" data-testid="spell-restriction" style={{ color: "var(--danger)", marginTop: 0 }}>
          {ct(restriction)} {r.gmMayAllow}
        </div>
      )}
      {spell.element === "all" && (
        <label className="field" style={{ maxWidth: 260 }}>
          <span className="label">{r.universalElement}</span>
          <RichSelect variant="anneau" value={cast.element} onChange={(v) => set({ spellElement: v as SpellRing, spellRing: null })}>
            {SPELL_RINGS.map((ring) => <RingOption key={ring} ring={ring} />)}
          </RichSelect>
        </label>
      )}
      {school?.spellcasting?.ringSwap && (
        <div className="grid" style={{ gap: 6 }}>
          <label className="chk">
            <input
              type="checkbox" checked={!!opts.spellRing} disabled={c.voidPoints < 1 && !opts.spellRing}
              onChange={(e) => set({ spellRing: e.target.checked ? (otherRings[0] ?? null) : null })}
            />
            {" "}{r.ringSwap} <span className="muted">{r.left(c.voidPoints)}</span>
          </label>
          {opts.spellRing && (
            <label className="field" style={{ maxWidth: 260, marginLeft: 24 }}>
              <span className="label">{r.rollRing}</span>
              <RichSelect variant="anneau" value={opts.spellRing} onChange={(v) => set({ spellRing: v as SpellRing })}>
                {otherRings.map((ring) => <RingOption key={ring} ring={ring} />)}
              </RichSelect>
            </label>
          )}
        </div>
      )}
      {checkboxes}
      {cast.freeRaises.length > 0 && (
        <div className="hint" data-testid="spell-free-raises" style={{ color: "var(--accent-ink)" }}>
          {r.spellFreeRaises(cast.freeRaises.length, cast.freeRaises.map(ct).join(", "))}
        </div>
      )}
      <div className="castrow">
        <label className="field">
          <span className="label">{r.castRaises}</span>
          <NumberField className="in mono" min={0} max={10} value={opts.castRaises} onChange={(n) => set({ castRaises: n })} />
        </label>
        <div className="tnline" style={{ margin: 0 }}>
          <span>{r.castTime}</span>
          <b data-testid="cast-time">{ct(castTimeLabel(time))}</b>
        </div>
      </div>
      {raises.length > 0 && (
        <div className="spellraises" data-testid="spell-raises">
          <span className="label">{r.spellRaises}</span>
          <ul>{raises.map((raise) => <li key={raise}>{raise}</li>)}</ul>
        </div>
      )}
      {!spell.memorized && (
        <div className="hint" data-testid="spell-scroll">{r.scroll(spell.mastery)}</div>
      )}
      <SlotLine action={a} />
      <div className="hint">
        {r.interrupted(SPELL_CONCENTRATION.tn, SPELL_CONCENTRATION.base)}
      </div>
      {school && cat.spellReminders(school).map((note) => <div key={note} className="hint" style={{ color: "var(--accent-ink)" }}>{note}</div>)}
      {spell.effect && <div className="spelleffect prose" data-testid="spell-effect">{spell.effect}</div>}
    </div>
  );
}

function TnField({ action: a, opts, set }: { action: ActionDef; opts: RollOptions; set: (p: Partial<RollOptions>) => void }) {
  const r = useT().roller;
  const tnLabels = useT().rules.tnScale;
  switch (a.tn) {
    case null: return null;
    case "target":
      return <Stepper label={r.targetTn} step={5} min={0} value={opts.targetTN} onChange={(n) => set({ targetTN: n })} />;
    case "assessment":
      return <Stepper label={r.opponentRank} min={1} max={10} value={opts.opponentRank} onChange={(n) => set({ opponentRank: n })} />;
    case "opposed":
      return (
        <div className="field"><span className="label">{r.tn}</span><span className="muted" style={{ fontSize: 13, paddingTop: 6 }}>{r.opposed}</span></div>
      );
    default:
      // Rester concentré : ND 10, ou 5 + dégâts subis (F.2).
      if (a.id === CONCENTRATE_ACTION_ID) {
        return (
          <Stepper label={r.damageTakenTn(concentrationTn(opts.damageTaken))} min={0} value={opts.damageTaken ?? 0} onChange={(n) => set({ damageTaken: n || null })} />
        );
      }
      // Sort : ND fixé par la maîtrise (F.2).
      if (a.kind === "spell") {
        return (
          <div className="field">
            <span className="label">{r.baseTn}</span>
            <span className="mono" data-testid="spell-tn" style={{ paddingTop: 6 }}>{a.tn} <span className="muted">{r.masteryOf(a.spell?.mastery ?? 0)}</span></span>
          </div>
        );
      }
      return (
        <label className="field"><span className="label">{r.baseTn}</span>
          <RichSelect variant="ligne" className="mono" value={opts.tn} onChange={(v) => set({ tn: Number(v) })}>
            {TN_SCALE.map((s, i) => <option key={s.tn} value={s.tn}>{s.tn} · {tnLabels[i] ?? s.label}</option>)}
          </RichSelect>
        </label>
      );
  }
}

/** Techniques d'école à cocher pour ce jet (annexe C.5), remises à zéro à chaque nouvelle action. */
function TechniqueOptions({ effects }: { effects: readonly ActiveEffect[] }) {
  const { state, dispatch } = useStore();
  const c = useCharacter();
  const { techToggles, techInputs } = state.ui;
  const r = useT().roller;
  const ct = useCoreText();
  const cat = useCatalog();
  return (
    <div className="grid bonuses" style={{ gap: 6, marginBottom: 12 }} role="group" aria-label={r.techniques}>
      <div className="label">{r.techniques}</div>
      {effects.map((e) => {
        const effect = ct(describeEffect(e, c, techInputs[e.key]));
        return (
          <div key={e.key}>
            <label className="chk">
              <input type="checkbox" checked={!!techToggles[e.key]} onChange={(ev) => dispatch({ type: "toggleTechnique", key: e.key, on: ev.target.checked })} />
              {" "}{cat.effect(e).label || cat.effect(e).technique}{" "}
              <span className="muted">· {effect ? `${effect} · ` : ""}{"void" in e && e.void ? r.voidCost(e.void) : ""}{e.source}</span>
            </label>
            {"input" in e && e.input && (
              <label className="field" style={{ marginLeft: 24, maxWidth: 260 }}>
                <span className="label">{e.input}</span>
                <NumberField className="in mono" min={0} value={techInputs[e.key] ?? 0} onChange={(n) => dispatch({ type: "techniqueInput", key: e.key, value: n })} />
              </label>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ManeuverPicker({ effects }: { effects: readonly ActiveEffect[] }) {
  const { state, dispatch } = useStore();
  const c = useCharacter();
  const sel = state.ui.maneuvers;
  const list = effectiveManeuvers(c);
  const selected = selectedKeys(state.ui.techToggles);
  const reserved = effects.filter((e) => e.kind === "maneuver" && e.freeRaisesFor && effectOn(e, selected));
  const free = maneuverFreeRaises(effects, selected);
  const costs = maneuverCosts(state.ui.opts);
  const setCount = (id: string, count: number) => dispatch({ type: "maneuver", id, count });
  const setOpt = (patch: { calledZone?: CalledZone; quadruped?: boolean }) => dispatch({ type: "option", patch });
  const t = useT();
  const r = t.roller;
  const ct = useCoreText();
  return (
    <>
      <div className="label">{r.maneuvers} <span style={{ textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>{r.maneuversDetail}</span></div>
      <div className="mans">
        {list.map((m) => {
          const n = sel[m.id] ?? 0;
          const { name, effect } = maneuverText(m, t.rules);
          return m.stackable ? (
            <div key={m.id} className={`man${n ? " on" : ""}`}>
              <button type="button" aria-label={r.removeOne(name)} onClick={() => setCount(m.id, n - 1)}>−</button>
              <span title={effect}>{name} <b className="mono">{n}</b></span>
              <button type="button" aria-label={r.addOne(name)} onClick={() => setCount(m.id, n + 1)}>+</button>
            </div>
          ) : (
            <button key={m.id} type="button" className={`man${n ? " on" : ""}`} aria-pressed={n > 0} title={effect} onClick={() => setCount(m.id, n ? 0 : 1)}>
              {name} <b className="mono">{Math.max(0, (costs[m.id] ?? maneuverCost(c, m)) - (free[m.id] ?? 0))}</b>
            </button>
          );
        })}
      </div>
      {(sel.called ?? 0) > 0 && list.some((m) => m.id === "called") && (
        <label className="field" style={{ marginTop: 6, maxWidth: 260 }}>
          <span className="label">{r.calledZone}</span>
          <RichSelect variant="ligne" value={state.ui.opts.calledZone} onChange={(v) => setOpt({ calledZone: v as CalledZone })}>
            {CALLED_ZONES.map((z) => <option key={z.id} value={z.id}>{r.zoneCost(t.rules.calledZones[z.id] ?? z.label, z.cost)}</option>)}
          </RichSelect>
        </label>
      )}
      {(sel.knockdown ?? 0) > 0 && list.some((m) => m.id === "knockdown") && (
        <label className="chk" style={{ marginTop: 6 }}>
          <input type="checkbox" checked={state.ui.opts.quadruped} onChange={(e) => setOpt({ quadruped: e.target.checked })} />
          {" "}{r.quadruped} <span className="muted">{r.quadrupedCost}</span>
        </label>
      )}
      {reserved.map((e) => (
        <div key={e.key} className="hint" style={{ marginTop: 4, color: "var(--accent-ink)" }}>
          {r.reserved(ct(describeEffect(e, c)), e.source)}
        </div>
      ))}
    </>
  );
}

/** Explication des manœuvres choisies et note des augmentations de dégâts, sous Plus d'options (annexe 66.2). */
function ManeuverNotes() {
  const { state } = useStore();
  const c = useCharacter();
  const r = useT().roller;
  const sel = state.ui.maneuvers;
  const list = effectiveManeuvers(c);
  return (
    <>
      {(sel[DAMAGE_MANEUVER_ID] ?? 0) > 0 && (
        <div className="hint" data-testid="damage-raises-note" style={{ margin: 0 }}>
          {r.damageRaisesNote}
        </div>
      )}
      {list.filter((m) => sel[m.id]).map((m) => (
        <div key={m.id} className="hint" style={{ margin: 0 }}>• <b>{m.name}</b> : {m.effect}</div>
      ))}
    </>
  );
}

/** Lignes de « Derniers jets » affichées (3 sur mobile par styles.css, annexe 65.1). */
const HISTORY_SHOWN = 5;

/** Attaque réussie, Akodo R5 compris (ND de base atteint : l'attaque touche sans ses augmentations). */
const hits = (r: RollRecord) => typeof r.tn === "number" && (r.result.total >= r.tn || !!r.baseSuccess);

/** Détail d'un jet resté dans le corps du lanceur, sous les options : augmentations, Feinte, Désarmement, marge. */
function RollDetails({ roll: r }: { roll: RollRecord }) {
  const t = useT().roller;
  const rules = useT().rules;
  if (typeof r.tn !== "number") return null;
  const { total } = r.result;
  const ok = total >= r.tn;
  const margin = total - r.tn;
  return (
    <>
      {ok && (r.raises > 0 || r.free > 0) && <div className="hint">{t.raisesToApply(r.raises + r.free, r.free)}</div>}
      {/* Manœuvres réussies dans le corps ; perdues, dans le pied. */}
      {ok && r.maneuvers.length > 0 && <div className="hint">{t.maneuversResult(true, r.maneuvers.map((x) => maneuverLabel(x, rules)).join(", "))}</div>}
      {r.feint ? <div className="hint" data-testid="feint-note">{t.feint(r.feint)}</div> : null}
      {r.disarm && <div className="hint" data-testid="disarm-note">{t.disarm}</div>}
      {ok && !r.raises && margin >= TN_PER_RAISE && r.kind !== "damage" && (
        <div className="hint">{t.margin(margin, Math.floor(margin / TN_PER_RAISE))}</div>
      )}
    </>
  );
}

/** Verdict compact du pied : réussite ou échec et marge, total adverse, ou total seul (annexe 65.1). */
function BarVerdict({ roll: r }: { roll: RollRecord }) {
  const t = useT().roller;
  const { total } = r.result;
  if (typeof r.tn === "number") {
    const ok = total >= r.tn;
    const margin = total - r.tn;
    return (
      <span className={`verdict ${ok ? "ok" : "ko"}`}>
        {ok ? t.success : t.failure} <span className="mono">{total} / {r.tn} ({margin >= 0 ? "+" : ""}{margin})</span>
      </span>
    );
  }
  if (r.tn === "opposed" && r.opponent !== undefined) {
    const v = opposedVerdict(total, r.opponent, r.raises);
    return (
      <span className={`verdict${v === "win" ? " ok" : v === "lose" ? " ko" : ""}`} data-testid="opposed-verdict">
        {t.opposedVerdict[v]} <span className="mono">{total} / {r.opponent}</span>
      </span>
    );
  }
  return (
    <span className="verdict">
      <span className="mono">{total}</span>{" "}
      <span className="muted vlabel">{r.tn === "opposed" ? t.toCompare : r.kind === "damage" ? t.woundsDealt : r.kind === "initiative" ? t.initiative : ""}</span>
    </span>
  );
}

/** Notes du pied : saisi à la main, Akodo R5, manœuvres, dés pré-remplis, marge à battre, Défense totale. */
function BarNotes({ roll: r }: { roll: RollRecord }) {
  const t = useT().roller;
  const rules = useT().rules;
  const { locale } = useLocale();
  const ok = typeof r.tn === "number" && r.result.total >= r.tn;
  const notes = [
    r.manual && <span key="m" className="tag manual-tag">{t.manualRoll.tag}</span>,
    r.baseSuccess && <span key="b" data-testid="base-success" style={{ color: "var(--accent-ink)" }}>{t.baseSuccess(r.baseTn ?? 0)}</span>,
    !ok && r.maneuvers.length > 0 && <span key="mv">{t.maneuversResult(false, r.maneuvers.map((x) => maneuverLabel(x, rules)).join(", "))}</span>,
    r.damageDice > 0 && !r.disarm && <span key="d">{t.prefilled(`+${formatPool(r.damageDice, 0, locale)}`)}</span>,
    r.tn === "opposed" && r.opponent !== undefined && r.raises > 0 && <span key="o">{t.neededMargin(opposedMargin(r.raises))}</span>,
    r.fullDefense && <span key="f">{t.fullDefense(fullDefenseBonus(r.result.total))}</span>,
  ].filter(Boolean);
  return notes.length > 0 ? <div className="note">{notes.flatMap((n, i) => (i ? [" ", n] : [n]))}</div> : null;
}

interface RollBarProps {
  action: ActionDef;
  tn: number | null | "opposed";
  pool: string;
  /** Jet dont le total sert à la suite (annexe 62.2) : champ Total et Noter aux vrais dés. */
  manual: boolean;
  onRoll: () => void;
  onNote: (total: number) => void;
  onToast?: (text: string) => void;
}

/**
 * Pied de jet collé en bas du lanceur (annexe 65.1) : ND final, Lancer ou Total, puis le verdict, les dés en petit
 * et les enchaînements (dégâts de l'attaque réussie, deuxième attaque en action simple, Fin du round).
 */
function RollBar({ action: a, tn, pool, manual, onRoll, onNote, onToast }: RollBarProps) {
  const { state, dispatch } = useStore();
  const c = useCharacter();
  const { locale } = useLocale();
  const ct = useCoreText();
  const t = useT().roller;
  const b = t.bar;
  const { ui } = state;
  const last = ui.lastRoll?.actionId === a.id ? ui.lastRoll : null;
  // « Fin du round » sur bureau : message à la place du verdict, jusqu'au jet suivant.
  const [roundDone, setRoundDone] = useState<RollResult | null>(null);
  const done = !!last && roundDone === last.result;

  const actions = currentActions(c, ui);
  const attack = a.attack ? a : a.kind === "damage" && a.parent ? actions.find((x) => x.id === a.parent) : undefined;
  const damage = a.attack ? actions.find((x) => x.kind === "damage" && x.parent === a.id) : undefined;
  const chain = !!last && !!damage && hits(last);
  const skirmish = ui.situation === "combat" && ui.sub === "skirmish";
  const after = !!last && !!attack && !chain && skirmish;
  const again = after && !!attack && isSimpleAttack(c, toPoolAction(attack), contextOf(ui)) && ui.attacksThisRound < 2;
  let damagePool = "";
  if (chain && damage) {
    const pend = ui.pendingDamage?.parent === a.id ? ui.pendingDamage : null;
    const p = poolFor(c, damage, { ...DEFAULT_ROLL_OPTIONS, extraRolled: pend && !pend.disarm ? pend.dice : 0, disarm: !!pend?.disarm }, uiRollStance(ui), undefined, {
      mounted: ui.mounted, centerLastRound: ui.centerLastRound,
    });
    damagePool = formatPool(p.rolled, p.kept, locale);
  }
  const endRound = () => {
    if (!last) return;
    dispatch({ type: "newRound" });
    if (window.matchMedia?.(MOBILE_QUERY).matches) {
      dispatch({ type: "closeSheet" });
      onToast?.(b.roundToast);
    } else {
      setRoundDone(last.result);
    }
    document.getElementById(ACTIONS_TITLE_ID)?.focus();
  };

  return (
    <div className="rollbar" data-testid="rollbar">
      {/* Qui lance, juste au-dessus du geste qu'il change (Lancer, ou Total + Noter) : allumé = le Carnet lance,
          éteint = vrais dés ; le libellé ne change pas, seul le dessin suit l'état (annexes 67.2, 68.1). */}
      <div className="rb-top">
        {/* Vrais dés sans suite : pas de total à noter, l'aide ne le demande pas (annexe 68.3). */}
        <span className="rb-who">{ui.showDiceRoller ? t.diceSource.onHint : manual ? t.diceSource.offHint : t.diceSource.offHintFree}</span>
        <button type="button" className="dicebtn" aria-pressed={ui.showDiceRoller}
          onClick={() => dispatch({ type: "diceRoller", show: !ui.showDiceRoller })}>
          <D6Icon />
          <span>{t.diceSource.label}</span>
          <span className="knob" aria-hidden="true" />
        </button>
      </div>
      <div className="rb-main">
        {typeof tn === "number" && (
          <div className="rb-tn"><span className="label">{b.tn}</span><b data-testid="bar-tn">{tn}</b></div>
        )}
        {tn === "opposed" && <div className="rb-tn rb-opp"><small>{t.beatTotal}</small></div>}
        {ui.showDiceRoller
          ? <button type="button" className="btn primary rb-go" onClick={onRoll}>{t.roll(pool)}</button>
          : manual
            ? <ManualField onNote={onNote} />
            : <div className="hint rb-real">{b.realOnly(pool)}</div>}
      </div>
      <div aria-live="polite">
        {done && <div className="rb-out"><span className="note">{b.roundDone}</span></div>}
        {last && !done && (
          <div className="rb-out">
            <BarVerdict roll={last} />
            {(chain || after) && (
              <span className="nexts">
                {chain && damage && (
                  <button type="button" className="btn accent sm nextbtn" aria-label={b.nextLabel(ct(damage.label))} onClick={() => dispatch({ type: "select", id: damage.id })}>
                    {b.next(ct(damage.label), damagePool)}
                  </button>
                )}
                {again && attack && (
                  <button type="button" className="btn accent sm nextbtn" aria-label={b.againLabel(ct(attack.label))} onClick={() => dispatch({ type: "select", id: attack.id })}>
                    {b.again(ct(attack.label))}
                  </button>
                )}
                {after && <button type="button" className="btn sm nextbtn" onClick={endRound}>{b.endRound}</button>}
              </span>
            )}
            {last.result.dice.length > 0 && (
              <div className="minidice">
                {last.result.dice.map((d, i) => (
                  <span key={i} className={[d.kept ? "k" : "", d.faces.length > 1 ? "x" : ""].filter(Boolean).join(" ")} title={t.dieTitle(d.faces.join(" + "), !!d.rerolledOne)}>
                    {d.total}
                  </span>
                ))}
              </div>
            )}
            <BarNotes roll={last} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Une ligne « sert à la suite » d'un total noté (annexe 62.2). */
function manualUseText(u: ManualUse, t: Messages["roller"]["manualRoll"]["uses"], ct: (x: CoreText) => string, locale: Locale): string {
  switch (u.code) {
    case "attack": return t.attack(u.tn);
    case "damageDice": return t.damageDice(`+${formatPool(u.dice, 0, locale)}`, ct(u.label));
    case "feint": return t.feint(u.cap);
    case "baseTn": return t.baseTn(u.tn);
    default: return t[u.code];
  }
}

/** Lanceur masqué : ce que le total noté dans le pied servira à la suite (annexe 62.3), juste au-dessus du pied. */
function ManualUses({ uses }: { uses: readonly ManualUse[] }) {
  const m = useT().roller.manualRoll;
  const ct = useCoreText();
  const { locale } = useLocale();
  return (
    <div className="manualroll" role="group" aria-labelledby="mr-title" data-testid="manual-roll">
      <span className="label" id="mr-title">{m.title}</span>
      <ul className="hint mr-use" id="mr-use">
        {uses.map((u) => <li key={u.code}>{manualUseText(u, m.uses, ct, locale)}</li>)}
      </ul>
    </div>
  );
}

/**
 * Total d'un jet fait aux vrais dés, dans le pied (annexe 65.1) : Entrée vaut un clic ; après validation, champ vidé
 * et focus rendu au champ (annexe 62.3).
 */
function ManualField({ onNote }: { onNote: (total: number) => void }) {
  const t = useT().roller;
  const m = t.manualRoll;
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const submit = () => {
    if (draft === "") return;
    onNote(Math.max(0, Math.trunc(Number(draft)) || 0));
    setDraft("");
    input.current?.focus();
  };
  return (
    <div className="rb-manual">
      <input
        ref={input} className="in mono" type="number" inputMode="numeric" min={0} step={1} placeholder={m.total}
        aria-label={m.totalLabel} aria-describedby="mr-use" value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
      />
      <button type="button" className="btn accent" aria-label={m.note} disabled={draft === ""} onClick={submit}>{t.bar.note}</button>
    </div>
  );
}
