import React from 'react';
import { Search } from 'lucide-react';

interface SearchFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function SearchField({ id, label, placeholder, value, onChange, className = 'lg:w-80' }: SearchFieldProps) {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-3" />
      <input
        id={id}
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full rounded-full border border-line bg-white pl-11 pr-4 text-[0.98rem] text-hull transition-[border-color,box-shadow] placeholder:text-ink-3 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
      />
    </div>
  );
}
