/**
 * @file paperOptions.js
 * @description Paper layout settings (Cards tab): picture level per card type
 * and for the controls, which card trays are hidden, and Component icons.
 */

/** Card types with a level row and a Hide toggle */
export const PAPER_CARD_KEYS = ["direction", "speed", "color", "button", "time"];
/** Level rows: card types plus the controls */
export const PAPER_LEVEL_KEYS = [...PAPER_CARD_KEYS, "controls"];
/** Levels that can be chosen today */
export const PAPER_LEVELS = ["paper", "paper-color"];

export const DEFAULT_PAPER_OPTIONS = {
    levels: { direction: "paper", speed: "paper", color: "paper", button: "paper", time: "paper", controls: "paper" },
    hidden: { direction: false, speed: false, color: false, button: false, time: false },
    componentIcons: false,
};

/**
 * Unknown keys dropped, bad or missing values use the default.
 *
 * @param {Object} options - Raw options (for example from localStorage)
 * @returns {Object} Valid options
 */
export const normalizePaperOptions = (options) => {
    const o = options && typeof options === "object" ? options : {};
    const levels = o.levels && typeof o.levels === "object" ? o.levels : {};
    const hidden = o.hidden && typeof o.hidden === "object" ? o.hidden : {};
    const result = { levels: {}, hidden: {}, componentIcons: o.componentIcons === true };
    PAPER_LEVEL_KEYS.forEach((k) => {
        result.levels[k] = PAPER_LEVELS.includes(levels[k]) ? levels[k] : DEFAULT_PAPER_OPTIONS.levels[k];
    });
    PAPER_CARD_KEYS.forEach((k) => {
        result.hidden[k] = hidden[k] === true;
    });
    return result;
};
