import { useId } from "react";
import { useT } from "../../i18n";
import { NumberField } from "./fields";

interface StepperProps {
  label: string;
  value: number;
  onChange: (n: number) => void;
  /** Pas des boutons −/+ : 5 pour un ND, 1 pour le reste. La saisie directe accepte tout entier. */
  step?: number;
  min?: number;
  max?: number;
}

/**
 * Compteur −/+ du lanceur (lot 66, annexe 66.3) : bouton −, champ saisissable, bouton +.
 * Groupe nommé par le libellé ; − désactivé au minimum, + au maximum.
 */
export function Stepper({ label, value, onChange, step = 1, min, max }: StepperProps) {
  const s = useT().roller.stepper;
  const id = useId();
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  return (
    <div className="field">
      <span className="label" id={id}>{label}</span>
      <div className="step" role="group" aria-labelledby={id}>
        <button
          type="button" aria-label={s.minus(label, step)} disabled={min !== undefined && value <= min}
          onClick={() => onChange(clamp(value - step))}
        >−</button>
        <NumberField className="mono" aria-labelledby={id} min={min} max={max} value={value} onChange={onChange} />
        <button
          type="button" aria-label={s.plus(label, step)} disabled={max !== undefined && value >= max}
          onClick={() => onChange(clamp(value + step))}
        >+</button>
      </div>
    </div>
  );
}
