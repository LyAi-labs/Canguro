import { forwardRef, type ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

const base =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-2xl ' +
  'transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-crema-100';

const variants: Record<Variant, string> = {
  primary:
    'bg-coral-500 text-white hover:bg-coral-600 focus-visible:ring-coral-400 shadow-soft',
  secondary:
    'bg-teal-500 text-white hover:bg-teal-600 focus-visible:ring-teal-400 shadow-soft',
  outline:
    'border border-ink-200 bg-white text-ink-800 hover:bg-crema-100 focus-visible:ring-coral-400',
  ghost:
    'bg-transparent text-ink-700 hover:bg-crema-200 focus-visible:ring-coral-400',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
};

/** Botón de marca con variantes y estados accesibles (hover/focus). */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', size = 'md', fullWidth, className, type, ...props },
    ref,
  ) => (
    <button
      ref={ref}
      type={type ?? 'button'}
      className={clsx(
        base,
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = 'Button';

export default Button;
