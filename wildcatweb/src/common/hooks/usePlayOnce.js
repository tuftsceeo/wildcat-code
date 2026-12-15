/**
 * @file usePlayOnce.js
 * @description Plays a short CSS animation once per tap (Group H micro-animations).
 * Returns [key, play]. Put `key` on the animated element and add the animation
 * class only when key > 0: each play() bumps the key, which remounts the element
 * and restarts its animation. play() does nothing while animations are off
 * (Little animations off, Reduce motion on, or the device asks for reduced motion).
 * play() returns true when it played, so a caller can skip extra work otherwise.
 */
import { useCallback, useState } from "react";
import { useCustomization } from "../../context/CustomizationContext";

export const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const usePlayOnce = () => {
    const { animationsOn } = useCustomization() || {};
    const [key, setKey] = useState(0);
    const play = useCallback(() => {
        if (animationsOn === false || prefersReducedMotion()) return false;
        setKey((k) => k + 1);
        return true;
    }, [animationsOn]);
    return [key, play];
};

export default usePlayOnce;
