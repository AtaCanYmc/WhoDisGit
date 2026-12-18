import type React from 'react';

const VARIANTS = {
  primary: 'border-transparent bg-accent-fill text-on-accent hover:brightness-108 active:brightness-95',
  quiet: 'border-line-strong text-ink hover:bg-raised active:bg-canvas',
  quietDanger: 'border-line-strong text-bad hover:bg-raised active:bg-canvas',
  danger: 'border-transparent bg-bad text-canvas hover:brightness-108 active:brightness-95',
};
const SIZES = { normal: 'min-h-12 px-6 text-body', small: 'min-h-10 px-3 text-small' };

/** Also for links that look like buttons. */
export const buttonClass = (variant: keyof typeof VARIANTS = 'quiet', size: keyof typeof SIZES = 'small'): string =>
  `inline-flex items-center justify-center gap-2 rounded-xs border py-1 font-semibold transition-[background-color,filter] duration-100 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50 ${SIZES[size]} ${VARIANTS[variant]}`;

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
}

export const Button: React.FC<ButtonProps> = ({ variant, size, className = '', type = 'button', ...props }) => (
  <button type={type} className={`${buttonClass(variant, size)} ${className}`} {...props} />
);

/** Also for links that show only an icon. Both need an aria-label. */
export const iconButtonClass =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-xs text-muted transition-colors duration-100 hover:bg-raised hover:text-ink motion-reduce:transition-none';

export const IconButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { 'aria-label': string }> = ({ className = '', type = 'button', ...props }) => (
  <button type={type} className={`${iconButtonClass} ${className}`} {...props} />
);
