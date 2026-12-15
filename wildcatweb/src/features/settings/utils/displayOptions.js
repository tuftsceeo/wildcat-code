/**
 * @file displayOptions.js
 * @description What text and numbers students see on each step. The reading
 * level (Settings > Reading) sets most of these as a preset (see
 * readingPresets.js); the defaults are the Intermediate preset, the default
 * level. A teacher can then change single settings. Hidden text stays in
 * screen-reader labels.
 *
 * Every change and every loaded value goes through normalizeDisplayOptions.
 *
 * Critical sight words have no "hide" option and always show: PORT with the
 * port letter, PRESSED / RELEASED on the Button step, STOP on every bar of the
 * Stop step. They tell a student, and an adult helping, which state is
 * chosen. Older saved stop.words and button.words values are dropped.
 */

/** Position step: how the angle is shown */
export const POSITION_ANGLE_MODES = ["hidden", "fraction", "degrees"];

/** Position step: how far one dial step turns */
export const POSITION_DIAL_STEPS = ["quarter", "eighth"];

/** Wait step: how the seconds are shown */
export const WAIT_DISPLAY_MODES = ["dots", "number", "words"];

/** Wait step: the longest wait students can pick (seconds) */
export const WAIT_MAX_CHOICES = [10, 60];

/**
 * Everywhere: port names as PORT above the letter in a chip ("port", the
 * default) or in full ("MOTOR A"). The chip always has PORT with it; an older
 * saved "letter" choice becomes "port".
 */
export const PORT_NAME_MODES = ["port", "full"];

/**
 * Allowed values for each option: an array lists the choices, "flag" means
 * true or false. The first group key is the step the option belongs to.
 */
const SCHEMA = {
    position: {
        angle: POSITION_ANGLE_MODES,
        steps: POSITION_DIAL_STEPS,
        statusText: "flag", // "Turn the dial" and "No change"
    },
    lights: {
        labels: "flag", // "Hub Light: Red" and the "Light Color" heading
    },
    time: {
        display: WAIT_DISPLAY_MODES,
        max: WAIT_MAX_CHOICES,
    },
    color: {
        names: "flag", // "Current Color: Teal" and the "WAIT FOR COLOR" heading
    },
    labels: {
        portNames: PORT_NAME_MODES,
        captions: "flag", // Words around the values: "WAIT FOR", "TO", "HUB LIGHT"
    },
};

/** The Intermediate reading preset, with quarter turns and a 10 second limit */
export const DEFAULT_DISPLAY_OPTIONS = {
    position: { angle: "fraction", steps: "quarter", statusText: true },
    lights: { labels: true },
    time: { display: "words", max: 10 },
    color: { names: true },
    labels: { portNames: "port", captions: true },
};

const isValid = (allowed, value) => (allowed === "flag" ? typeof value === "boolean" : allowed.includes(value));

/**
 * Fill in missing values and drop unknown ones
 *
 * @param {Object} options - Raw options (for example from localStorage)
 * @returns {Object} Valid display options
 */
export const normalizeDisplayOptions = (options) => {
    const source = options && typeof options === "object" ? options : {};
    const result = {};
    Object.entries(SCHEMA).forEach(([group, keys]) => {
        const raw = source[group] && typeof source[group] === "object" ? source[group] : {};
        result[group] = {};
        Object.entries(keys).forEach(([key, allowed]) => {
            result[group][key] = isValid(allowed, raw[key]) ? raw[key] : DEFAULT_DISPLAY_OPTIONS[group][key];
        });
    });
    return result;
};

/**
 * Change one value in one group
 *
 * @param {Object} options - Current options
 * @param {string} group - Group key, e.g. "position"
 * @param {string} key - Option key, e.g. "angle"
 * @param {*} value - New value (ignored if not valid)
 * @returns {Object} New options
 */
export const setDisplayOption = (options, group, key, value) => {
    const current = normalizeDisplayOptions(options);
    if (!current[group] || !(key in current[group])) return current;
    return normalizeDisplayOptions({ ...current, [group]: { ...current[group], [key]: value } });
};

/**
 * One group's options, with defaults if the context isn't loaded yet
 *
 * @param {Object} options - Display options from the customization context
 * @param {string} group - Group key
 * @returns {Object} That group's options
 */
export const displayGroup = (options, group) => options?.[group] || DEFAULT_DISPLAY_OPTIONS[group];

/**
 * A port's name, as Settings > Reading chooses: the letter alone, or
 * the full name. Screen-reader labels always use the full name.
 *
 * @param {string} fullName - e.g. "MOTOR A"
 * @param {string} port - e.g. "A"
 * @param {Object} options - Display options from the customization context
 * @returns {string} "A" or "MOTOR A"
 */
export const portName = (fullName, port, options) =>
    displayGroup(options, "labels").portNames === "full" ? fullName : port;

/**
 * Whether the words around the values show (Settings > Reading)
 *
 * @param {Object} options - Display options from the customization context
 * @returns {boolean} Captions shown
 */
export const showCaptions = (options) => displayGroup(options, "labels").captions;
