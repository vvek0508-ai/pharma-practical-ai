import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'icon' | 'with-icon' | 'muted';
  icon?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  icon,
  children,
  className = '',
  ...props
}) => {
  if (variant === 'icon') {
    return (
      <button
        type="button"
        className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-muted text-light-on-surface-muted transition-colors duration-state-change ease-state-change hover:bg-light-outline focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary ${className}`}
        {...props}
      >
        {icon && <span className="material-symbols-outlined text-[18px]">{icon}</span>}
        {children}
      </button>
    );
  }

  if (variant === 'with-icon') {
    return (
      <button
        type="button"
        className={`inline-flex items-center gap-gutter-sm rounded-full bg-light-surface-card text-light-on-surface border border-light-outline px-gutter-md py-gutter-sm font-label text-label-md shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary ${className}`}
        {...props}
      >
        {icon && (
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {icon}
          </span>
        )}
        <span>{children}</span>
      </button>
    );
  }

  if (variant === 'muted') {
    return (
      <button
        type="button"
        className={`inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-surface-muted text-light-on-surface px-gutter-md py-gutter-sm font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-light-outline ${className}`}
        {...props}
      >
        {icon && <span className="material-symbols-outlined text-[16px]">{icon}</span>}
        <span>{children}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-frame-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary disabled:opacity-50 ${className}`}
      {...props}
    >
      {icon && <span className="material-symbols-outlined text-[16px]">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};

interface ChipProps {
  label: string;
  tone?: 'green' | 'cyan' | 'lavender' | 'yellow' | 'pink' | 'muted' | 'dark';
  icon?: string;
  active?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
}

const TONE_MAP: Record<NonNullable<ChipProps['tone']>, string> = {
  green: 'bg-pastel-green text-on-pastel-green border border-emerald-200/80',
  cyan: 'bg-pastel-cyan text-on-pastel-cyan border border-sky-200/80',
  lavender: 'bg-pastel-lavender text-on-pastel-lavender border border-violet-200/80',
  yellow: 'bg-pastel-yellow text-on-pastel-yellow border border-amber-200/80',
  pink: 'bg-pastel-pink text-on-pastel-pink border border-rose-200/80',
  muted: 'bg-light-surface-muted text-light-on-surface-muted border border-light-outline/60',
  dark: 'bg-frame-dark text-on-frame-dark border border-frame-dark',
};

export const Chip: React.FC<ChipProps> = ({
  label,
  tone = 'muted',
  icon,
  active,
  onClick,
  onRemove,
  className = '',
}) => {
  const toneCls = active ? TONE_MAP.dark : TONE_MAP[tone];
  const baseCls = `inline-flex items-center gap-gutter-xs rounded-full px-3 py-1 font-label text-label-sm transition-colors duration-state-change ease-state-change ${toneCls} ${className}`;

  if (onRemove) {
    return (
      <span className={baseCls}>
        {icon && <span className="material-symbols-outlined text-[14px]">{icon}</span>}
        <span>{label}</span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className="inline-flex items-center justify-center hover:opacity-70"
        >
          <span className="material-symbols-outlined text-[14px]">close</span>
        </button>
      </span>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={`${baseCls} hover:opacity-90`}>
        {icon && <span className="material-symbols-outlined text-[14px]">{icon}</span>}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <span className={baseCls}>
      {icon && <span className="material-symbols-outlined text-[14px]">{icon}</span>}
      <span>{label}</span>
    </span>
  );
};

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  className?: string;
  inputId?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search practicals and subjects',
  onSubmit,
  className = '',
  inputId = 'global-search-input',
}) => {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className={`flex items-center gap-gutter-sm rounded-full bg-light-surface-card px-gutter-md py-2 border border-light-outline focus-within:border-light-primary transition-colors duration-state-change ${className}`}
    >
      <button
        type="submit"
        aria-label="Submit search"
        className="inline-flex items-center justify-center text-light-on-surface-variant"
      >
        <span className="material-symbols-outlined text-[18px]">search</span>
      </button>
      <input
        id={inputId}
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border-none bg-transparent p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0"
      />
    </form>
  );
};

interface StatTileProps {
  value: string | number;
  label: string;
  tone: 'cyan' | 'green' | 'lavender' | 'yellow' | 'pink';
  onClick?: () => void;
}

const DOT_MAP: Record<StatTileProps['tone'], string> = {
  cyan: 'bg-sky-500',
  green: 'bg-emerald-500',
  lavender: 'bg-violet-500',
  yellow: 'bg-amber-500',
  pink: 'bg-rose-500',
};

export const StatTile: React.FC<StatTileProps> = ({ value, label, tone, onClick }) => {
  const cls = `rounded-md bg-light-surface-card border border-light-outline p-gutter-md text-left shadow-ambient transition-colors duration-state-change ${
    onClick ? 'cursor-pointer hover:border-slate-300' : ''
  }`;
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={cls}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="font-label text-label-sm text-light-on-surface-variant">{label}</span>
        <span className={`w-2 h-2 rounded-full ${DOT_MAP[tone]}`} />
      </div>
      <div className="font-stat text-stat-lg tabular-nums text-light-on-surface">{value}</div>
    </div>
  );
};
