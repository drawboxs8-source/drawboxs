import { motion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';

export default function AnimatedBackground() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const spheres = [
    { size: 420, x: '8%', y: '16%', duration: 22, delay: 0 },
    { size: 340, x: '78%', y: '58%', duration: 26, delay: 2 },
    { size: 360, x: '56%', y: '8%', duration: 24, delay: 4 },
  ];

  const lightGradients = [
    'radial-gradient(circle, rgba(226, 232, 240, 0.65) 0%, transparent 70%)',
    'radial-gradient(circle, rgba(203, 213, 225, 0.5) 0%, transparent 70%)',
    'radial-gradient(circle, rgba(37, 99, 235, 0.08) 0%, transparent 70%)',
  ];

  const darkGradients = [
    'radial-gradient(circle, rgba(30, 41, 59, 0.55) 0%, transparent 70%)',
    'radial-gradient(circle, rgba(51, 65, 85, 0.4) 0%, transparent 70%)',
    'radial-gradient(circle, rgba(59, 130, 246, 0.14) 0%, transparent 70%)',
  ];

  const gradients = isLight ? lightGradients : darkGradients;

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden"
      style={{ backgroundColor: 'var(--palette-60)' }}
    >
      {/* Subtle 30% Cool Steel top wash */}
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse at top right, rgba(241, 245, 249, 0.9), transparent 65%)'
            : 'radial-gradient(ellipse at top right, rgba(20, 27, 41, 0.9), transparent 65%)',
        }}
      />

      {/* Ambient steel & subtle royal blue orbs */}
      {spheres.map((sphere, index) => (
        <motion.div
          key={index}
          className="absolute rounded-full blur-3xl"
          style={{
            width: sphere.size,
            height: sphere.size,
            left: sphere.x,
            top: sphere.y,
            background: gradients[index],
          }}
          animate={{
            x: [0, 40, -40, 0],
            y: [0, -40, 40, 0],
            scale: [1, 1.08, 0.94, 1],
          }}
          transition={{
            duration: sphere.duration,
            delay: sphere.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
