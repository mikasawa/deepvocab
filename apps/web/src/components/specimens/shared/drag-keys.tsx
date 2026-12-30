/** Lets the keyboard move what the mouse drags. The stage shows the focus itself. */
export function DragKeys({
  title,
  value,
  set,
  focus,
  step = 0.05,
}: {
  title: string;
  value: number;
  set: (value: number) => void;
  focus: (on: boolean) => void;
  step?: number;
}) {
  return (
    <input
      style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
      type="range"
      min={0}
      max={1}
      step={step}
      value={value}
      aria-label={title}
      aria-valuetext={`${Math.round(value * 100)}%`}
      onFocus={() => focus(true)}
      onBlur={() => focus(false)}
      onChange={(event) => set(event.currentTarget.valueAsNumber)}
    />
  );
}
