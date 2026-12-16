/**
 * @file usePaperSettings.js
 * @description Paper settings state for PaperApp.
 *
 * Persistence: CustomizationProvider saves a fixed list of wildcatweb keys and
 * would drop a nested `paper` object, so the flat registry (paperSettings.js) is
 * saved directly to localStorage under PAPER_STORAGE_KEY ("paperSettings").
 * wildcatweb's "customizationSettings" is never read or written here.
 */
import { useEffect, useState } from "react";
import { CARD_TYPES } from "../model";
import {
    PAPER_STORAGE_KEY,
    EXTRA_LEVEL_KEYS,
    getDefaultPaperSettings,
    getSetting,
    prefersReducedMotion,
} from "./paperSettings";

/** @returns {Object} Saved registry merged over the defaults */
export const loadPaperSettings = () => {
    const defaults = getDefaultPaperSettings();
    try {
        const raw = localStorage.getItem(PAPER_STORAGE_KEY);
        const saved = raw ? JSON.parse(raw) : null;
        return saved && typeof saved === "object" ? { ...defaults, ...saved } : defaults;
    } catch (e) {
        return defaults;
    }
};

export const savePaperSettings = (settings) => {
    try {
        localStorage.setItem(PAPER_STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
        // storage full or unavailable: settings still apply for this visit
    }
};

/** @returns {Object} Board `levels` map: { direction, ..., sensorIdentity, controls } (raw saved values) */
export const levelsFromSettings = (settings) => {
    const levels = {};
    [...CARD_TYPES, ...EXTRA_LEVEL_KEYS].forEach((k) => {
        levels[k] = getSetting(settings, `level.${k}`);
    });
    return levels;
};

/** @returns {Object} Board `hidden` map: cardType -> bool */
export const hiddenFromSettings = (settings) => {
    const hidden = {};
    CARD_TYPES.forEach((t) => {
        hidden[t] = !!getSetting(settings, `hidden.${t}`);
    });
    return hidden;
};

/** "still" when chosen or when the system asks for reduced motion */
export const effectiveMotion = (settings) =>
    prefersReducedMotion() ? "still" : getSetting(settings, "motion");

/**
 * @returns {[Object, Function]} settings registry and setter (persists on change).
 * While mounted, contrast "high" adds body.high-contrast; the previous state is restored on unmount.
 */
const usePaperSettings = () => {
    const [settings, setSettings] = useState(loadPaperSettings);

    useEffect(() => {
        savePaperSettings(settings);
    }, [settings]);

    const high = getSetting(settings, "contrast") === "high";
    useEffect(() => {
        const cls = document.body.classList;
        const had = cls.contains("high-contrast");
        cls.toggle("high-contrast", high);
        return () => cls.toggle("high-contrast", had);
    }, [high]);

    return [settings, setSettings];
};

export default usePaperSettings;
