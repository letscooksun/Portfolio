/*
 * Motion language: long, soft settles with no overshoot.
 * MotionConfig reducedMotion="user" (App.jsx) strips transforms for people who
 * prefer reduced motion, leaving only gentle opacity fades.
 */
export const EASE_OUT = [0.16, 1, 0.3, 1];

export const rise = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE_OUT } },
};

/* Masked line reveal for display type. */
export const lineReveal = {
  hidden: { y: '115%' },
  visible: { y: '0%', transition: { duration: 1.1, ease: EASE_OUT } },
};

export const stagger = (staggerChildren = 0.09, delayChildren = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren, delayChildren } },
});

export const inViewOnce = { once: true, amount: 0.1 };
