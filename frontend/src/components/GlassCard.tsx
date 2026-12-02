import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'motion/react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  neonBorder?: boolean;
  style?: CSSProperties;
}

export default function GlassCard({
  children,
  className = '',
  hover = false,
  neonBorder = false,
  style,
}: GlassCardProps) {
  const classes = `
    palette-glass rounded-3xl shadow-xl
    ${neonBorder ? 'palette-glass-accent' : ''}
    ${className}
  `;

  if (hover) {
    return (
      <motion.div
        className={classes}
        style={style}
        whileHover={{ scale: 1.02, y: -4 }}
        transition={{ type: 'spring', stiffness: 300 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={classes} style={style}>
      {children}
    </div>
  );
}
