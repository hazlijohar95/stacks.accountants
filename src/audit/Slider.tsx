import css from "./Slider.module.css";

interface Props {
  label: string;
  shown: string;
  min: number;
  max: number;
  step: number;
  value: number;
  set: (value: number) => void;
}
export function Slider({ label, shown, min, max, step, value, set }: Props) {
  return (
    <label class={css.slider}>
      <span>
        {label} <span class="mono">{shown}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        style={`--at:${(value - min) / (max - min)}`}
        onInput={(event) => set(event.currentTarget.valueAsNumber)}
      />
    </label>
  );
}
