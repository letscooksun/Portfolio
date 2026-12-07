/*
 * Playful Geometric motion language: bouncy, elastic pop entrances and overshoots.
 * MotionConfig reducedMotion="user" (App.jsx) strips transforms for people who
 * prefer reduced motion, leaving only gentle opacity fades.
 */
export const EASE_BOUNCE = [0.34, 1.56, 0.64, 1];
export const EASE_OUT = [0.22, 1, 0.36, 1];

export const popIn = {
  hidden: { opacity: 0, scale: 0.88, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_BOUNCE, delay },
  }),
};

export const fadeUp = {
  hidden: { opacity: 0, y: 20, scale: 0.96 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: EASE_BOUNCE, delay },
  }),
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: (delay = 0) => ({
    opacity: 1,
    transition: { duration: 0.45, ease: EASE_OUT, delay },
  }),
};

/* Masked bouncy line reveal for display type. */
export const lineReveal = {
  hidden: { y: '108%' },
  visible: (delay = 0) => ({
    y: '0%',
    transition: { duration: 0.65, ease: EASE_BOUNCE, delay },
  }),
};

export const stagger = (staggerChildren = 0.07, delayChildren = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren, delayChildren } },
});

export const inViewOnce = { once: true, amount: 0.1 };
