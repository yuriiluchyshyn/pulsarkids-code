# REACT PERFORMANCE & ANIMATION RULES

## Core Rule
NEVER write pure CSS `@keyframes` or non-hardware-accelerated CSS `transition` rules for game/UI animations. Always use modern React animation libraries (`framer-motion` or `gsap`).

## Approved Stack
1. **Framer Motion (`framer-motion`)**: Default choice for UI state transitions, enter/exit animations (`AnimatePresence`), gestures, and spring physics.
2. **GSAP (`@gsap/react`)**: Default choice for complex timelines, SVG animations, and multi-element sequence orchestration.
3. **Lottie (`lottie-react`)**: Default choice for heavy vector/After Effects animations.

## Performance Checklist for Mobile / Android WebView
- ONLY animate GPU-composited properties: `transform` (`x`, `y`, `scale`, `rotate`, `rotateX/Y`) and `opacity`.
- NEVER animate: `top`, `left`, `right`, `bottom`, `width`, `height`, `margin`, `padding`, `box-shadow`, `filter`.
- Touch Optimization: Apply `user-select: none;` and `-webkit-tap-highlight-color: transparent;` globally.
- Use `useGSAP` hook for proper lifecycle cleanup in React components.