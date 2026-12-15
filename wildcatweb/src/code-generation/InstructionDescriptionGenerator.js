/**
 * @file InstructionDescriptionGenerator.js
 * @description Utility functions for generating human-readable descriptions of
 * instructions using simplified translations from JSON files.
 */

import { getSpeedDescription } from "../features/commandPanel/dashboards/motor/utils/motorSpeedUtils";
import { speedLevel } from "../features/commandPanel/dashboards/motor/utils/directionUtils";
import { formatPosition, positionFraction } from "../features/commandPanel/dashboards/motor/utils/positionUtils";
import { getTranslatedText, getUIText } from "../translations/loader";
import { isMotorAction, toConfigArray } from "../common/utils/actionSubtypes";

/**
 * What one motor does in a motor step. Speed steps take direction from the
 * speed's sign; Clockwise and Counterclockwise take it from the step type.
 *
 * @param {Object} config - One motor's configuration
 * @param {string} subtype - Step subtype
 * @param {string} [positionAngle="degrees"] - How Position steps show the angle
 * @returns {{stop: boolean, direction?: string, level?: string, position?: Object}} Motion
 */
const describeMotion = (config, subtype, positionAngle = "degrees") => {
    if (subtype === "motorStop") return { stop: true };
    if (subtype === "position") return { stop: false, position: describePosition(config.position, positionAngle) };
    if (subtype === "cw" || subtype === "ccw") {
        const level = speedLevel(config.speed);
        if (!level) return { stop: true };
        return { stop: false, direction: subtype === "cw" ? "clockwise" : "countercw", level };
    }
    const speed = config.speed || 0;
    if (speed === 0) return { stop: true };
    const { level, direction } = getSpeedDescription(speed);
    return { stop: false, direction, level };
};

/**
 * Template and values for a Position step, following the angle setting in
 * Settings > Actions: degrees ("the +90° mark"), fraction ("¼ turn
 * clockwise") or hidden (no number).
 *
 * @param {number} position - Saved angle
 * @param {string} positionAngle - "degrees", "fraction" or "hidden"
 * @returns {{key: string, values: Object}} Template key and values
 */
const describePosition = (position, positionAngle) => {
    if (positionAngle === "hidden") return { key: "motor_position_hidden", values: {} };
    if (positionAngle === "fraction") {
        const { fraction, direction } = positionFraction(position);
        if (!direction) return { key: "motor_position_zero", values: {} };
        return {
            key: "motor_position_fraction",
            values: { fraction, direction: direction === "cw" ? "clockwise" : "countercw" },
        };
    }
    return { key: "motor_position", values: { mark: formatPosition(position) } };
};

/** Text for a Position step's motor */
const positionText = (motion, portText, language, complexityLevel) =>
    getTranslatedText(motion.position.key, language, complexityLevel, { port: portText, ...motion.position.values });

/** The configurations a motor step describes (Stop steps list only stopped motors) */
const motorConfigs = (instruction) =>
    toConfigArray(instruction.configuration).filter(
        (config) =>
            config.port &&
            (instruction.subtype !== "motorStop" || config.stop) &&
            (instruction.subtype !== "position" || typeof config.position === "number"),
    );

/**
 * Generates a human-readable description of an instruction
 *
 * @param {Object} instruction - The instruction configuration
 * @param {string} language - Language code (defaults to 'en')
 * @param {string} complexityLevel - Text complexity level (defaults to 'intermediate')
 * @param {number} slotNumber - Current slot number for sequencing context (0-based)
 * @param {Object} [options] - Display options
 * @param {string} [options.positionAngle="degrees"] - How Position steps show the angle
 * @returns {string} Human-readable description
 */
export const generateDescription = (instruction, language = "en", complexityLevel = "intermediate", slotNumber = 0, options = {}) => {
    const positionAngle = options.positionAngle || "degrees";
    if (!instruction || !instruction.type) {
        return "Empty slot";
    }

    // Motor steps: Speed, Clockwise, Counterclockwise, Stop, Position
    if (isMotorAction(instruction.type, instruction.subtype)) {
        const configs = motorConfigs(instruction);
        if (configs.length > 1) {
            return generateMultiMotorDescription(configs, instruction.subtype, language, complexityLevel, slotNumber, positionAngle);
        }
        if (configs.length === 1) {
            return generateSingleDescription(configs[0], instruction.subtype, language, complexityLevel, slotNumber, positionAngle);
        }
        return "Motor action (not set up)";
    }

    if (instruction.type === "action" && instruction.subtype === "lights") {
        const color = (instruction.configuration || {}).color || "off";
        let translatedText =
            color === "off"
                ? getTranslatedText("light_off", language, complexityLevel)
                : getTranslatedText("light_action", language, complexityLevel, { color });

        if ((complexityLevel === "text_only" || complexityLevel === "advanced") && slotNumber === 0) {
            translatedText = translatedText.replace(/^Next,|^Then,/i, "First,");
        }

        return translatedText;
    }

    if (instruction.type === "input" && instruction.subtype === "time") {
        const { seconds = 0 } = instruction.configuration || {};

        // Modify the template key based on whether it's the first slot
        const templateKey = "wait_action";
        let translatedText = getTranslatedText(templateKey, language, complexityLevel, { seconds });

        // For text_only and advanced levels, adjust for first slot if needed
        if ((complexityLevel === "text_only" || complexityLevel === "advanced") && slotNumber === 0) {
            // Replace "Next" with "First" for the first slot
            translatedText = translatedText.replace(/^Next,|^Then,/i, "First,");
        }

        return translatedText;
    }

    if (instruction.type === "input" && instruction.subtype === "button") {
        const config = instruction.configuration || {};
        const portText = getUIText(`button${config.port || "A"}`, language);
        const condition = getUIText(config.waitCondition || "pressed", language);

        // Get translated text from the appropriate template
        let translatedText = getTranslatedText("button_action", language, complexityLevel, { port: portText, condition });

        // For text_only and advanced levels, adjust for first slot if needed
        if ((complexityLevel === "text_only" || complexityLevel === "advanced") && slotNumber === 0) {
            // Replace "Next" with "First" for the first slot
            translatedText = translatedText.replace(/^Next,|^Then,/i, "First,");
        }

        return translatedText;
    }

    if (instruction.type === "input" && instruction.subtype === "color") {
        const config = instruction.configuration || {};
        const portText = getUIText(`color${config.port || "A"}`, language);
        const color = config.color || "red";

        // "Unknown" means the sensor sees no color, so it gets its own sentence
        let translatedText =
            color === "unknown"
                ? getTranslatedText("color_none", language, complexityLevel, { port: portText })
                : getTranslatedText("color_action", language, complexityLevel, { port: portText, color });

        // For text_only and advanced levels, adjust for first slot if needed
        if ((complexityLevel === "text_only" || complexityLevel === "advanced") && slotNumber === 0) {
            // Replace "Next" with "First" for the first slot
            translatedText = translatedText.replace(/^Next,|^Then,/i, "First,");
        }

        return translatedText;
    }

    // Default for unknown instruction types
    return `${instruction.type === "action" ? "Action" : "Input"}: ${instruction.subtype || "unknown"}`;
};

/**
 * Generate a description for a single motor instruction
 *
 * @param {Object} config - Motor configuration
 * @param {string} language - Language code
 * @param {string} complexityLevel - Complexity level ID
 * @param {number} slotNumber - Current slot number (0-based)
 * @returns {string} Human-readable description
 */
function generateSingleDescription(config, subtype, language, complexityLevel, slotNumber, positionAngle) {
    if (!config || !config.port) return "Motor action (not set up)";

    const port = config.port;
    const portText = getUIText(`motor${port}`, language);
    const motion = describeMotion(config, subtype, positionAngle);

    if (motion.stop) {
        // Get stop text from the appropriate template
        let translatedText = getTranslatedText("motor_stop", language, complexityLevel, { port: portText });

        // For text_only and advanced levels, adjust for first slot if needed
        if ((complexityLevel === "text_only" || complexityLevel === "advanced") && slotNumber === 0) {
            // Replace "Next" with "First" for the first slot
            translatedText = translatedText.replace(/^Next,|^Then,/i, "First,");
        }

        return translatedText;
    }

    // Get motor action text from the appropriate template
    let translatedText = motion.position
        ? positionText(motion, portText, language, complexityLevel)
        : getTranslatedText("motor_action", language, complexityLevel, {
              port: portText,
              direction: motion.direction,
              speed: motion.level,
          });

    // For text_only and advanced levels, adjust for first slot if needed
    if ((complexityLevel === "text_only" || complexityLevel === "advanced") && slotNumber === 0) {
        // Replace "Next" with "First" for the first slot
        translatedText = translatedText.replace(/^Next,|^Then,/i, "First,");
    }

    return translatedText;
}

/**
 * Generate a description for multiple motor instructions
 *
 * @param {Object} instruction - Full instruction object with configuration array
 * @param {string} language - Language code
 * @param {string} complexityLevel - Complexity level ID
 * @param {number} slotNumber - Current slot number (0-based)
 * @returns {string} Combined human-readable description
 */
function generateMultiMotorDescription(configs, subtype, language, complexityLevel, slotNumber, positionAngle) {
    if (!Array.isArray(configs) || configs.length === 0) {
        return "Motor action (not set up)";
    }

    // Generate descriptions for each motor
    const descriptions = configs.map((config, index) => {
        const port = config.port;
        const portText = getUIText(`motor${port}`, language);
        const motion = describeMotion(config, subtype, positionAngle);

        // Base description without any connector words
        let description;

        if (motion.stop) {
            // Get base stop text without connector words
            description = getTranslatedText("motor_stop", language, complexityLevel, { port: portText });
        } else if (motion.position) {
            description = positionText(motion, portText, language, complexityLevel);
        } else {
            // Get base action text without connector words
            description = getTranslatedText("motor_action", language, complexityLevel, {
                port: portText,
                direction: motion.direction,
                speed: motion.level,
            });
        }

        // Remove leading connectors for all formats
        description = description.replace(/^Next,\s+|^Then,\s+/i, "");

        // For first motor in first slot (index 0, slotNumber 0), add "First," prefix
        if (index === 0 && slotNumber === 0 && complexityLevel === "text_only") {
            // Convert first letter to lowercase after adding "First,"
            description = "First, " + description.charAt(0).toLowerCase() + description.slice(1);
        }
        if (index === 0 && slotNumber > 0 && complexityLevel === "text_only") {
            // Convert first letter to lowercase after adding "First,"
            description = "Next, " + description.charAt(0).toLowerCase() + description.slice(1);
        }

        return description;
    });

    // Join the descriptions differently based on complexity level
    if (complexityLevel === "text_only") {
        // For text_only and advanced, use "while" to join - with first description maintaining case
        if (descriptions.length === 2) {
            // For exactly two motors: "Motor A spins clockwise while Motor B spins countercw."
            const firstDesc = descriptions[0];

            // Convert first letter of second description to lowercase
            const secondDesc = descriptions[1].charAt(0).toLowerCase() + descriptions[1].slice(1);

            // Remove period from first description if it exists
            const cleanFirstDesc = firstDesc.endsWith(".") ? firstDesc.slice(0, -1) : firstDesc;

            return `${cleanFirstDesc} while ${secondDesc}`;
        } else {
            // For 3+ motors, use commas and "while" for the last one
            // "Motor A spins clockwise, Motor B spins countercw, while Motor C stops."
            const lastDesc = descriptions[descriptions.length - 1].charAt(0).toLowerCase() + descriptions[descriptions.length - 1].slice(1);

            // Remove periods from all but the last description
            const firstDescriptions = descriptions.slice(0, -1).map((desc) => (desc.endsWith(".") ? desc.slice(0, -1) : desc));

            return `${firstDescriptions.join(", ")} while ${lastDesc}`;
        }
    }
    if (complexityLevel === "advanced" || complexityLevel === "intermediate") {
        return descriptions.join(" ");
    } else {
        // For other complexity levels, just join with periods
        return descriptions.join(". ");
    }
}

/**
 * Determines animation duration based on speed value
 *
 * @param {number} speed - Speed value (-1000 to 1000)
 * @returns {string} CSS animation duration
 */
export const getAnimationDuration = (speed) => {
    const absSpeed = Math.abs(speed);

    if (absSpeed === 0) return "0s"; // No animation when stopped
    if (absSpeed <= 330) return "3s"; // Slow
    if (absSpeed <= 660) return "2s"; // Medium
    return "1s"; // Fast
};

/**
 * Get speed class based on numeric value
 *
 * @param {number} speed - Speed value (-1000 to 1000)
 * @returns {string} Speed class (slow, medium, fast)
 */
export const getSpeedClass = (speed) => {
    const absSpeed = Math.abs(speed);

    if (absSpeed === 0) return "stop";
    if (absSpeed <= 330) return "slow";
    if (absSpeed <= 660) return "medium";
    return "fast";
};
