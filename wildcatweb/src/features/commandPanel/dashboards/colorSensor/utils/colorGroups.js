/**
 * @file colorGroups.js
 * @description Simplify colors (#33). With a merge on, the picker shows one
 * color for a group, and a step for any color in the group waits for any of
 * them. The robot still senses every color.
 */

/**
 * Each merge: the color the picker keeps, and the colors folded into it.
 * "turquoise" is an alias older programs saved for "teal".
 */
export const COLOR_MERGES = {
    blues: { lead: "blue", members: ["azure", "teal", "turquoise"] },
    pinkRed: { lead: "red", members: ["pink"] },
    orangeYellow: { lead: "yellow", members: ["orange"] },
};

/** Picker values that are aliases, never shown or listed in a group */
const ALIASES = ["turquoise"];

/**
 * The merge a color belongs to, if that merge is on
 *
 * @param {string} value - Stored color value
 * @param {Object} simplifyColors - Simplify colors settings
 * @returns {Object|null} The merge, or null
 */
const findActiveMerge = (value, simplifyColors) => {
    if (!simplifyColors) return null;
    const entry = Object.entries(COLOR_MERGES).find(
        ([key, merge]) =>
            simplifyColors[key] &&
            (merge.lead === value || merge.members.includes(value)),
    );
    return entry ? entry[1] : null;
};

/**
 * The color the picker shows for a stored value (the lead when merged)
 *
 * @param {string} value - Stored color value
 * @param {Object} simplifyColors - Simplify colors settings
 * @returns {string} Color value to display
 */
export const getDisplayColor = (value, simplifyColors) => {
    const merge = findActiveMerge(value, simplifyColors);
    return merge ? merge.lead : value;
};

/**
 * Whether the picker hides a color because it is folded into another
 *
 * @param {string} value - Color value
 * @param {Object} simplifyColors - Simplify colors settings
 * @returns {boolean} True if hidden
 */
export const isMergedAway = (value, simplifyColors) => {
    const merge = findActiveMerge(value, simplifyColors);
    return Boolean(merge && merge.lead !== value);
};

/**
 * Every color a step waits for: the group when merged, else the color alone
 *
 * @param {string} value - Stored color value
 * @param {Object} simplifyColors - Simplify colors settings
 * @returns {string[]} Color values, lead first
 */
export const getColorGroup = (value, simplifyColors) => {
    const merge = findActiveMerge(value, simplifyColors);
    if (!merge) return [value];
    return [merge.lead, ...merge.members.filter((m) => !ALIASES.includes(m))];
};

/**
 * A copy of an instruction with its color shown as the picker shows it, for
 * descriptions and labels. Other instructions come back unchanged.
 *
 * @param {Object} instruction - Slot instruction
 * @param {Object} simplifyColors - Simplify colors settings
 * @returns {Object} Instruction for display
 */
export const withDisplayColor = (instruction, simplifyColors) => {
    if (
        instruction?.type !== "input" ||
        instruction?.subtype !== "color" ||
        !instruction.configuration?.color
    ) {
        return instruction;
    }
    const color = getDisplayColor(instruction.configuration.color, simplifyColors);
    if (color === instruction.configuration.color) return instruction;
    return { ...instruction, configuration: { ...instruction.configuration, color } };
};
