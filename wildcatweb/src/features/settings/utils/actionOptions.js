/**
 * @file actionOptions.js
 * @description Rules for the Actions settings tab: which action step types
 * students can pick. Every change and every loaded value goes through
 * normalizeActionOptions so the rules always hold.
 */

/** Option keys in the order the Actions tab lists them. */
export const ACTION_OPTION_KEYS = ["speed", "cw", "ccw", "stop", "position", "lights"];

/**
 * Options whose step type is built. The others show in the Actions tab as
 * "coming soon" and can't be turned on. Later branches add to this list.
 */
export const BUILT_ACTION_OPTIONS = ["speed", "cw", "ccw", "stop", "position", "lights"];

/**
 * Default: Speed only (today's behavior). Switches to Motor position once
 * the position step ships and has been tested on a hub.
 */
export const DEFAULT_ACTION_OPTIONS = {
    speed: true,
    cw: false,
    ccw: false,
    stop: false,
    position: false,
    lights: false,
};

/**
 * Apply the rules to a set of options.
 * - Unknown keys are dropped; missing keys are false.
 * - Clockwise or Counterclockwise turns Stop on.
 * - If nothing is on, fall back to the default.
 *
 * @param {Object} options - Raw options (for example from localStorage)
 * @returns {Object} Options that satisfy the rules
 */
export const normalizeActionOptions = (options) => {
    if (!options || typeof options !== "object") {
        return { ...DEFAULT_ACTION_OPTIONS };
    }

    const result = {};
    ACTION_OPTION_KEYS.forEach((key) => {
        result[key] = options[key] === true;
    });

    if (result.cw || result.ccw) {
        result.stop = true;
    }

    if (!ACTION_OPTION_KEYS.some((key) => result[key])) {
        return { ...DEFAULT_ACTION_OPTIONS };
    }

    return result;
};

/**
 * Why an option's switch can't be changed right now, or null if it can.
 *
 * @param {Object} options - Current (normalized) options
 * @param {string} key - Option key
 * @param {string[]} built - Option keys whose step type is built
 * @returns {"comingSoon"|"needsStop"|"lastOption"|null} Lock reason
 */
export const getActionOptionLock = (options, key, built = ACTION_OPTION_KEYS) => {
    if (!options[key] && !built.includes(key)) {
        return "comingSoon";
    }
    if (key === "stop" && options.stop && (options.cw || options.ccw)) {
        return "needsStop";
    }
    const onCount = ACTION_OPTION_KEYS.filter((k) => options[k]).length;
    if (options[key] && onCount === 1) {
        return "lastOption";
    }
    return null;
};

/**
 * Flip one option and apply the rules. A locked option is left unchanged.
 *
 * @param {Object} options - Current options
 * @param {string} key - Option key to flip
 * @param {string[]} built - Option keys whose step type is built
 * @returns {Object} New options
 */
export const toggleActionOption = (options, key, built = ACTION_OPTION_KEYS) => {
    const current = normalizeActionOptions(options);
    if (!ACTION_OPTION_KEYS.includes(key) || getActionOptionLock(current, key, built)) {
        return current;
    }
    return normalizeActionOptions({ ...current, [key]: !current[key] });
};
