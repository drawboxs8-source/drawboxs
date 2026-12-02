import type { ReactNode, ButtonHTMLAttributes } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';

interface GlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
}

export default function GlowButton({
  children,
  onClick,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled,
  style,
  ...props
}: GlowButtonProps) {
  const variantClass =
    variant === 'outline' ? 'palette-btn-outline' : 'palette-btn-primary';

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={style}
      className={`px-8 py-3 rounded-full font-semibold transition-all cursor-pointer ${variantClass} ${className} ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      whileHover={disabled ? {} : { scale: 1.03 }}
      whileTap={disabled ? {} : { scale: 0.96 }}
      {...(props as HTMLMotionProps<'button'>)}
    >
      {children}
    </motion.button>
  );
}
