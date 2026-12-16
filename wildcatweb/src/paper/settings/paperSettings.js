/**
 * @file paperSettings.js
 * @description Paper mode settings registry (handoff 9.1) and helpers.
 */
import { CARD_TYPES, LEVELS, AVAILABLE_LEVELS } from "../model";

export const PAPER_STORAGE_KEY = "paperSettings";
export const PINNED_SIMPLIFY_COLORS = { blues: true, pinkRed: false, orangeYellow: true };
export const DEFAULT_LEVEL = "paper";
export const MOTIONS = ["calm", "still"];
export const CONTRASTS = ["standard", "high"];
/** Level rows beyond the card types */
export const EXTRA_LEVEL_KEYS = ["sensorIdentity", "controls"];

export const prefersReducedMotion = () => {
    try {
        return !!(typeof window !== "undefined" && window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) {
        return false;
    }
};

export const prefersMoreContrast = () => {
    try {
        return !!(typeof window !== "undefined" && window.matchMedia &&
            window.matchMedia("(prefers-contrast: more)").matches);
    } catch (e) {
        return false;
    }
};

/** @returns {Object} Flat registry: level.<x>, hidden.<cardType>, motion, contrast */
export const getDefaultPaperSettings = () => {
    const s = {};
    CARD_TYPES.forEach((t) => {
        s[`level.${t}`] = DEFAULT_LEVEL;
        s[`hidden.${t}`] = false;
    });
    EXTRA_LEVEL_KEYS.forEach((k) => {
        s[`level.${k}`] = DEFAULT_LEVEL;
    });
    Object.keys(PINNED_SIMPLIFY_COLORS).forEach((k) => {
        s[`simplify.${k}`] = PINNED_SIMPLIFY_COLORS[k];
    });
    s.motion = prefersReducedMotion() ? "still" : "calm";
    s.contrast = prefersMoreContrast() ? "high" : "standard";
    return s;
};

export const PAPER_INITIAL_SETTINGS = {
    simplifyColors: PINNED_SIMPLIFY_COLORS,
    paper: getDefaultPaperSettings(),
};

export const isLevelAvailable = (level) => AVAILABLE_LEVELS.includes(level);

/** Saved Photo/AAC/App (or unknown) values fall back to the labelled placeholder frame */
export const resolveLevel = (value) => (isLevelAvailable(value) ? value : "placeholder");

export const getSetting = (settings, key) => {
    const v = settings ? settings[key] : undefined;
    return v === undefined ? getDefaultPaperSettings()[key] : v;
};

/** Returns a new settings object; rejects unselectable levels and bad motions */
export const setSetting = (settings, key, value) => {
    if (key.startsWith("level.") && (!LEVELS.includes(value) || !isLevelAvailable(value))) return settings;
    if (key === "motion" && !MOTIONS.includes(value)) return settings;
    if (key === "contrast" && !CONTRASTS.includes(value)) return settings;
    if (key.startsWith("hidden.") || key.startsWith("simplify.")) value = !!value;
    return { ...(settings || {}), [key]: value };
};

export const getLevel = (settings, key) => resolveLevel(getSetting(settings, `level.${key}`));
export const isHidden = (settings, cardType) => !!getSetting(settings, `hidden.${cardType}`);
export const getMotion = (settings) => getSetting(settings, "motion");
export const getContrast = (settings) => getSetting(settings, "contrast");

/** Simplify colors for the run (wildcatweb shape); the tray never changes */
export const SIMPLIFY_KEYS = Object.keys(PINNED_SIMPLIFY_COLORS);
export const getSimplifyColors = (settings) => {
    const out = {};
    SIMPLIFY_KEYS.forEach((k) => {
        out[k] = !!getSetting(settings, `simplify.${k}`);
    });
    return out;
};
