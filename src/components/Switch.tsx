interface SwitchProps {
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel?: string;
}

export function Switch({ id, checked, onCheckedChange, ariaLabel }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      data-state={checked ? 'checked' : 'unchecked'}
      onClick={() => onCheckedChange(!checked)}
      className="peer inline-flex h-[1.15rem] w-8 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-neutral-200 shadow-2xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-1 focus-visible:ring-offset-neutral-100 data-[state=checked]:bg-neutral-900 dark:bg-neutral-800 dark:focus-visible:ring-neutral-600 dark:focus-visible:ring-offset-neutral-950 dark:data-[state=checked]:bg-neutral-100"
    >
      <span
        data-state={checked ? 'checked' : 'unchecked'}
        className="pointer-events-none block size-4 translate-x-0 rounded-full bg-white shadow-xs ring-0 transition-transform data-[state=checked]:translate-x-[calc(100%-2px)] dark:bg-neutral-300 dark:data-[state=checked]:bg-neutral-950"
      />
    </button>
  );
}
