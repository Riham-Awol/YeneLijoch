import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 focus-visible:outline-brand-500',
  secondary: 'bg-white text-ink border border-line hover:bg-cream focus-visible:outline-brand-500',
  danger: 'bg-berbere-500 text-white hover:bg-berbere-600 focus-visible:outline-berbere-500',
  ghost: 'text-ink hover:bg-black/5 focus-visible:outline-brand-500',
};

export function Button({ variant = 'primary', loading = false, icon: Icon, className = '', children, disabled, ...props }) {
  return (
    <button
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : Icon ? <Icon className="size-4" aria-hidden /> : null}
      {children}
    </button>
  );
}
