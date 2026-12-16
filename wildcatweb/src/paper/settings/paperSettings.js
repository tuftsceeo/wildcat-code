/**
 * @file paperSettings.js
 * @description Paper mode settings helpers. The settings themselves live in
 * the app's CustomizationContext (paperOptions, reduceMotion, highContrast, ...).
 */

/** True when the system asks for reduced motion */
export const prefersReducedMotion = () => {
    try {
        return !!(typeof window !== "undefined" && window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) {
        return false;
    }
};
