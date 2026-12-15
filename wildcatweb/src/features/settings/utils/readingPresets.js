/**
 * @file readingPresets.js
 * @description Each reading level (Settings > Reading) is a preset for the
 * words and labels on the steps. Choosing a level sets all of them; a teacher
 * can then change single settings, which marks the level "(custom)".
 *
 * Not in the presets: the longest wait (time.max) and the dial steps
 * (position.steps). They are math or motor-control choices, not words, and
 * stay in the Actions and Sense tabs. Read aloud follows the level on its own
 * (on at Icon) unless the Voice tab overrides it.
 *
 * Table: notes/reading-presets-plan.md.
 */

import { normalizeDisplayOptions } from "./displayOptions";

/** The settings each preset sets, as [group, key] */
export const PRESET_KEYS = [
    ["time", "display"],
    ["position", "angle"],
    ["position", "statusText"],
    ["lights", "labels"],
    ["color", "names"],
    ["labels", "captions"],
    ["labels", "portNames"],
];

const preset = (display, angle, statusText, lights, color, captions, portNames) => ({
    time: { display },
    position: { angle, statusText },
    lights: { labels: lights },
    color: { names: color },
    labels: { captions, portNames },
});

/** Presets by reading level id (translations/loader.js COMPLEXITY_LEVELS;
 * "text_only" is the level named Complex) */
export const READING_PRESETS = {
    icon_only: preset("dots", "hidden", false, false, false, false, "port"),
    beginner: preset("dots", "hidden", true, true, true, true, "port"),
    intermediate: preset("words", "fraction", true, true, true, true, "port"),
    advanced: preset("words", "fraction", true, true, true, true, "full"),
    text_only: preset("words", "degrees", true, true, true, true, "full"),
};

/**
 * The options with a level's preset applied. Settings outside the preset
 * (time.max, position.steps) are kept.
 *
 * @param {Object} options - Current display options
 * @param {string} level - Reading level id
 * @returns {Object} New display options (unchanged if the level is unknown)
 */
export const applyReadingPreset = (options, level) => {
    const current = normalizeDisplayOptions(options);
    const values = READING_PRESETS[level];
    if (!values) return current;
    const next = { ...current };
    PRESET_KEYS.forEach(([group, key]) => {
        next[group] = { ...next[group], [key]: values[group][key] };
    });
    return normalizeDisplayOptions(next);
};

/**
 * The preset settings that differ from a level's preset: the teacher's
 * custom choices
 *
 * @param {Object} options - Current display options
 * @param {string} level - Reading level id
 * @returns {Array<{group: string, key: string}>} Differences (empty if none
 * or the level is unknown)
 */
export const presetDifferences = (options, level) => {
    const current = normalizeDisplayOptions(options);
    const values = READING_PRESETS[level];
    if (!values) return [];
    return PRESET_KEYS.filter(([group, key]) => current[group][key] !== values[group][key]).map(([group, key]) => ({
        group,
        key,
    }));
};
