import React from 'react';

interface ToggleProps {
  on: boolean;
  onChange: () => void;
  label: string;
  /** Teks di samping sakelar: saat menyala, lalu saat mati. */
  words?: [string, string];
  disabled?: boolean;
}

/** Sakelar aktif / nonaktif. */
export default function Toggle({ on, onChange, label, words = ['Aktif', 'Nonaktif'], disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      disabled={disabled}
      className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full px-1.5 text-sm font-semibold text-hull disabled:opacity-50"
    >
      <span
        aria-hidden="true"
        className={`relative h-6 w-10 rounded-full transition-colors duration-300 ${on ? 'bg-pass' : 'bg-sky-300'}`}
      >
        <span
          className={`absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full bg-white transition-transform duration-300 ease-hoist ${
            on ? 'translate-x-4' : ''
          }`}
        />
      </span>
      {on ? words[0] : words[1]}
    </button>
  );
}
