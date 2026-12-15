/**
 * @file senseOptions.js
 * @description Rules for the Sense settings tab: which sense step types
 * students can pick. At least one must stay on. All are on by default
 * (today's behavior).
 */

/** Option keys in the order the Sense tab lists them */
export const SENSE_OPTION_KEYS = ["time", "button", "color"];

export const DEFAULT_SENSE_OPTIONS = { time: true, button: true, color: true };

/**
 * Apply the rules: unknown keys dropped, missing keys on, and if nothing is
 * on, fall back to the default.
 *
 * @param {Object} options - Raw options (for example from localStorage)
 * @returns {Object} Valid options
 */
export const normalizeSenseOptions = (options) => {
    if (!options || typeof options !== "object") return { ...DEFAULT_SENSE_OPTIONS };
    const result = {};
    SENSE_OPTION_KEYS.forEach((key) => {
        result[key] = typeof options[key] === "boolean" ? options[key] : DEFAULT_SENSE_OPTIONS[key];
    });
    if (!SENSE_OPTION_KEYS.some((key) => result[key])) return { ...DEFAULT_SENSE_OPTIONS };
    return result;
};

/**
 * True when this option is the last one on, so its switch is locked
 *
 * @param {Object} options - Current options
 * @param {string} key - Option key
 * @returns {boolean} Locked
 */
export const isLastSenseOption = (options, key) =>
    !!options[key] && SENSE_OPTION_KEYS.filter((k) => options[k]).length === 1;

/**
 * Flip one option and apply the rules. The last option on stays on.
 *
 * @param {Object} options - Current options
 * @param {string} key - Option key
 * @returns {Object} New options
 */
export const toggleSenseOption = (options, key) => {
    const current = normalizeSenseOptions(options);
    if (!SENSE_OPTION_KEYS.includes(key) || isLastSenseOption(current, key)) return current;
    return normalizeSenseOptions({ ...current, [key]: !current[key] });
};
