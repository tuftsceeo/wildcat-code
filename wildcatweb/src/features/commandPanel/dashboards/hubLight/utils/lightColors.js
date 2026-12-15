/**
 * @file lightColors.js
 * @description Colors the hub button light can show (#37). Hex values are the
 * LEGO colors the color sensor dashboard uses; "off" has no hex and is drawn
 * with theme colors.
 */

export const LIGHT_OFF = "off";

export const LIGHT_OPTIONS = [
    { value: "off", label: "Off" },
    { value: "pink", label: "Pink", hex: "#D432A3" },
    { value: "purple", label: "Violet", hex: "#8A2BE2" },
    { value: "blue", label: "Blue", hex: "#3C90EE" },
    { value: "azure", label: "Light Blue", hex: "#93E6FC" },
    { value: "teal", label: "Teal", hex: "#40E0D0" },
    { value: "green", label: "Green", hex: "#4BA551" },
    { value: "yellow", label: "Yellow", hex: "#FBE376" },
    { value: "orange", label: "Orange", hex: "#FFA500" },
    { value: "red", label: "Red", hex: "#EB3327" },
    { value: "white", label: "White", hex: "#FFFFFF" },
];

/**
 * The option for a saved color (unknown values read as Off)
 *
 * @param {string} value - Saved color
 * @returns {Object} Light option
 */
export const getLightOption = (value) =>
    LIGHT_OPTIONS.find((option) => option.value === value) || LIGHT_OPTIONS[0];
