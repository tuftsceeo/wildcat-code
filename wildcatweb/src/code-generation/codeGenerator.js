/**
 * @file codeGenerator.js
 * @description Utility for generating Python code from slot configurations
 * that will be executed on the robot, with compatibility for both type and deviceType.
 */

import {
    validateSpeed,
    getMotorDescription,
} from "../features/commandPanel/dashboards/motor/utils/motorSpeedUtils";
import { getColorGroup } from "../features/commandPanel/dashboards/colorSensor/utils/colorGroups";
import { toConfigArray, isMotorAction } from "../common/utils/actionSubtypes";
import { directionRunSpeed } from "../features/commandPanel/dashboards/motor/utils/directionUtils";
import { POSITION_SPEED, toSpikePosition } from "../features/commandPanel/dashboards/motor/utils/positionUtils";

// Constants for device types - match values in BLEContext.js
const DEVICE_TYPES = {
    MOTOR: 0x30, // 48 in decimal
    FORCE_SENSOR: 0x3c, // 60 in decimal
    COLOR_SENSOR: 0x3d, // 61 in decimal
    DISTANCE_SENSOR: 0x3e, // 62 in decimal
};

/**
 * Maps a stored color sensor value (from ColorSensorDash COLOR_OPTIONS) to the
 * LEGO SPIKE Prime `color` module constant name. Used by both the Play and
 * Test code paths so they always agree.
 *
 * @param {string} value - Stored color value (e.g. "teal", "azure", "unknown")
 * @returns {string} SPIKE Prime color constant name (e.g. "TURQUOISE")
 */
const SPIKE_COLOR_CONSTANTS = {
    pink: "MAGENTA",
    orange: "ORANGE",
    yellow: "YELLOW",
    green: "GREEN",
    blue: "BLUE",
    black: "BLACK",
    white: "WHITE",
    purple: "PURPLE",
    red: "RED",
    azure: "AZURE",
    teal: "TURQUOISE",
    unknown: "UNKNOWN",
    // Aliases kept for older saved programs
    turquoise: "TURQUOISE",
    gray: "UNKNOWN",
};

export function toSpikeColorConstant(value) {
    if (Object.prototype.hasOwnProperty.call(SPIKE_COLOR_CONSTANTS, value)) {
        return SPIKE_COLOR_CONSTANTS[value];
    }
    console.warn(
        `toSpikeColorConstant: unmapped color value "${value}", using UNKNOWN`,
    );
    return "UNKNOWN";
}

/**
 * Safely checks if a device of the specified type is connected to the given port
 *
 * @param {Object} portStates - State of all ports from BLEContext
 * @param {string} portLetter - Port letter (A-F)
 * @param {number} deviceType - Type of device to check for
 * @returns {boolean} Whether the specified device is connected
 */
function isDeviceConnected(portStates, portLetter, deviceType) {
    console.log(
        `Checking device type ${deviceType} on port ${portLetter}:`,
        portStates?.[portLetter],
    );

    // Handle the case where portStates is undefined/null
    if (!portStates) {
        return false;
    }

    // Handle the case where the port doesn't exist in portStates
    if (!portStates[portLetter]) {
        return false;
    }

    // Check both deviceType and type for countercw compatibility
    const state = portStates[portLetter];
    return state.deviceType === deviceType || state.type === deviceType;
}

// One level of indentation inside main()
const INDENT = "    ";

// Beeps that mark the start and end of a wait when testing one step
const TEST_WAIT_START = "await sound.beep((440), 250, release=50)";
const TEST_WAIT_END = [
    "await sound.beep((440), 100)",
    "await runloop.sleep_ms(50)",
    "await sound.beep((300), 100, release=10)",
];

/**
 * Import lines for a program made of the given slots
 *
 * @param {Array} slots - Slot configurations
 * @returns {string[]} Import lines
 */
const getImportLines = (slots) => {
    const hasLights = slots.some(
        (slot) => slot?.type === "action" && slot.subtype === "lights",
    );
    const lines = [
        "import runloop",
        "import time",
        hasLights ? "from hub import light, port, sound" : "from hub import port, sound",
        "import motor",
    ];
    const inputs = slots.filter((slot) => slot?.type === "input");
    if (inputs.some((slot) => slot.subtype === "button")) {
        lines.push("import force_sensor");
    }
    const hasColorSensor = inputs.some((slot) => slot.subtype === "color");
    if (hasColorSensor) {
        lines.push("import color_sensor");
    }
    if (hasColorSensor || hasLights) {
        lines.push("import color");
    }
    return lines;
};

/**
 * Lines for a device that isn't connected
 *
 * @param {string} indent - Indentation
 * @param {string} what - Device description, e.g. "Motor A"
 * @param {string} kind - "motor" or "sensor"
 * @returns {string[]} Comment and pass lines
 */
const disconnectedLines = (indent, what, kind) => [
    `${indent}# ${what} is disconnected or not detected`,
    `${indent}pass  # Skipping command for disconnected ${kind}`,
];

/** Speed step: run or stop each configured motor */
const motorLines = (slot, portStates, indent) => {
    const configs = Array.isArray(slot.configuration)
        ? slot.configuration
        : [slot.configuration];
    const lines = [];
    configs.forEach((config) => {
        if (!config || !config.port) return;
        const portLetter = config.port;
        const speed = validateSpeed(config.speed);
        if (!isDeviceConnected(portStates, portLetter, DEVICE_TYPES.MOTOR)) {
            lines.push(...disconnectedLines(indent, `Motor ${portLetter}`, "motor"));
            return;
        }
        lines.push(
            speed === 0
                ? `${indent}motor.stop(port.${portLetter})`
                : `${indent}motor.run(port.${portLetter}, ${speed})`,
        );
    });
    return lines;
};

/** Clockwise / Counterclockwise step: run each chosen motor; the subtype sets the sign */
const directionLines = (slot, portStates, indent) =>
    toConfigArray(slot.configuration).flatMap((config) => {
        if (!config.port) return [];
        if (!isDeviceConnected(portStates, config.port, DEVICE_TYPES.MOTOR)) {
            return disconnectedLines(indent, `Motor ${config.port}`, "motor");
        }
        const speed = directionRunSpeed(slot.subtype, config.speed);
        return [
            speed === 0
                ? `${indent}motor.stop(port.${config.port})`
                : `${indent}motor.run(port.${config.port}, ${speed})`,
        ];
    });

/** Stop step: stop each chosen motor */
const motorStopLines = (slot, portStates, indent) =>
    toConfigArray(slot.configuration).flatMap((config) => {
        if (!config.port || !config.stop) return [];
        if (!isDeviceConnected(portStates, config.port, DEVICE_TYPES.MOTOR)) {
            return disconnectedLines(indent, `Motor ${config.port}`, "motor");
        }
        return [`${indent}motor.stop(port.${config.port})`];
    });

/**
 * Turn motors to angles from their 0 mark by the shortest path, all at the
 * same time, and wait until every one has arrived.
 *
 * @param {Array<{port: string, position: number|string}>} moves - Motors and angles (a string is a Python name)
 * @param {string} indent - Indentation
 * @returns {string[]} Lines of Python
 */
const moveToPositionLines = (moves, indent) => {
    const call = ({ port, position }) =>
        `motor.run_to_absolute_position(port.${port}, ${position}, ${POSITION_SPEED}, direction=motor.SHORTEST_PATH)`;
    if (moves.length === 1) {
        return [`${indent}await ${call(moves[0])}`];
    }
    return [
        ...moves.map((move) => `${indent}move_${move.port} = ${call(move)}`),
        ...moves.map((move) => `${indent}await move_${move.port}`),
    ];
};

/** Position step (#38): turn each chosen motor to its angle */
const positionLines = (slot, portStates, indent) => {
    const lines = [];
    const moves = [];
    toConfigArray(slot.configuration).forEach((config) => {
        if (!config.port || typeof config.position !== "number") return;
        if (!isDeviceConnected(portStates, config.port, DEVICE_TYPES.MOTOR)) {
            lines.push(...disconnectedLines(indent, `Motor ${config.port}`, "motor"));
            return;
        }
        moves.push({ port: config.port, position: toSpikePosition(config.position) });
    });
    return moves.length > 0 ? [...lines, ...moveToPositionLines(moves, indent)] : lines;
};

/**
 * Connected motors that the program's motor steps use, in port order
 *
 * @param {Array} slots - All steps
 * @param {Object} portStates - Port connection states
 * @returns {string[]} Port letters
 */
const programMotorPorts = (slots, portStates) => {
    const ports = new Set();
    slots.forEach((slot) => {
        if (!slot || !isMotorAction(slot.type, slot.subtype)) return;
        toConfigArray(slot.configuration).forEach((config) => {
            if (config.port && isDeviceConnected(portStates, config.port, DEVICE_TYPES.MOTOR)) {
                ports.add(config.port);
            }
        });
    });
    return [...ports].sort();
};

/**
 * End of run (Steps settings): lines at the start and end of the program.
 * "stay" adds nothing; "start" remembers where each motor started and turns
 * it back there; "zero" turns each motor to its 0 mark.
 *
 * @param {string} endOfRun - "stay", "start" or "zero"
 * @param {string[]} ports - Motor ports the program uses
 * @param {string} indent - Indentation
 * @returns {{before: string[], after: string[]}} Lines of Python
 */
const endOfRunLines = (endOfRun, ports, indent) => {
    if (ports.length === 0 || (endOfRun !== "start" && endOfRun !== "zero")) {
        return { before: [], after: [] };
    }
    if (endOfRun === "start") {
        return {
            before: [
                `${indent}# Remember where the motors start`,
                ...ports.map((port) => `${indent}start_${port} = motor.absolute_position(port.${port})`),
            ],
            after: [
                `${indent}# End of run: motors go back to where they started`,
                ...moveToPositionLines(ports.map((port) => ({ port, position: `start_${port}` })), indent),
            ],
        };
    }
    return {
        before: [],
        after: [
            `${indent}# End of run: motors go back to 0`,
            ...moveToPositionLines(ports.map((port) => ({ port, position: 0 })), indent),
        ],
    };
};

/**
 * Hub light step: light the hub button in a color, or turn it off.
 * SPIKE 3's light module has only color(), so Off sets the light to BLACK.
 */
const lightLines = (slot, indent) => {
    const value = (slot.configuration || {}).color || "off";
    if (value === "off") {
        return [`${indent}light.color(light.POWER, color.BLACK)`];
    }
    return [`${indent}light.color(light.POWER, color.${toSpikeColorConstant(value)})`];
};

/** Wait step: beep once a second */
const timeLines = (slot, indent, test) => {
    const seconds = (slot.configuration || {}).seconds || 1;
    if (!test) {
        return [
            `${indent}for i in range(${seconds}):`,
            `${indent}${indent}await sound.beep((440), 50, release=40)`,
            `${indent}${indent}await runloop.sleep_ms(900)`,
        ];
    }
    return [
        `${indent}${TEST_WAIT_START}`,
        `${indent}for i in range(${seconds}):`,
        `${indent}${indent}await runloop.sleep_ms(900)`,
        `${indent}${indent}await sound.beep((440+80*(i%2)), 50, release=40+10*(i%2))`,
        ...TEST_WAIT_END.map((line) => `${indent}${line}`),
    ];
};

/** Button step: wait for the force sensor to be pressed or released */
const buttonLines = (slot, portStates, indent, test) => {
    const config = slot.configuration || {};
    const portLetter = config.port || "A";
    const pressed = (config.waitCondition || "pressed") === "pressed";
    if (!isDeviceConnected(portStates, portLetter, DEVICE_TYPES.FORCE_SENSOR)) {
        return disconnectedLines(indent, `Force sensor on port ${portLetter}`, "sensor");
    }
    const lines = [
        `${indent}# Wait until force sensor on port ${portLetter} is ${pressed ? "pressed" : "released"}`,
    ];
    if (test) lines.push(`${indent}${TEST_WAIT_START}`);
    lines.push(
        `${indent}while ${pressed ? "not " : ""}force_sensor.pressed(port.${portLetter}):`,
        `${indent}    await runloop.sleep_ms(50)`,
    );
    if (test) lines.push(...TEST_WAIT_END.map((line) => `${indent}${line}`));
    return lines;
};

/** Color step: wait for a color, or any color in its group (#33) */
const colorLines = (slot, portStates, indent, test, simplifyColors) => {
    const config = slot.configuration || {};
    const portLetter = config.port || "A";
    const value = config.color || "red";
    if (!isDeviceConnected(portStates, portLetter, DEVICE_TYPES.COLOR_SENSOR)) {
        return disconnectedLines(indent, `Color sensor on port ${portLetter}`, "sensor");
    }

    // SPIKE constants for the color, or each color in its group
    const constants = [
        ...new Set(getColorGroup(value, simplifyColors).map(toSpikeColorConstant)),
    ];
    const reading = `color_sensor.color(port.${portLetter})`;
    const condition =
        constants.length === 1
            ? `${reading} != color.${constants[0]}`
            : `${reading} not in (${constants.map((c) => `color.${c}`).join(", ")})`;
    const described =
        constants.length === 1
            ? constants[0]
            : `${constants.slice(0, -1).join(", ")} or ${constants[constants.length - 1]}`;

    const lines = [];
    if (test) lines.push(`${indent}${TEST_WAIT_START}`);
    lines.push(
        `${indent}# Wait until color sensor on port ${portLetter} detects ${described}`,
        `${indent}while ${condition}:`,
        `${indent}    await runloop.sleep_ms(50)`,
    );
    if (test) lines.push(...TEST_WAIT_END.map((line) => `${indent}${line}`));
    return lines;
};

/**
 * Python lines for one step. Both the whole program (Play) and a single step
 * (Test) use this, so each step type is written once.
 *
 * @param {Object} slot - Slot configuration
 * @param {Object} portStates - Current port connection states
 * @param {Object} options - Generation options
 * @param {string} options.indent - Indentation for each line
 * @param {boolean} options.test - True when testing one step (adds beeps)
 * @param {Object} options.simplifyColors - Simplify colors settings (#33)
 * @returns {string[]} Lines of Python
 */
const slotToLines = (slot, portStates = {}, options = {}) => {
    const { indent = INDENT, test = false, simplifyColors } = options;
    if (!slot || !slot.type || slot.isStopInstruction) return [];

    if (slot.type === "action" && slot.subtype === "motor") {
        return motorLines(slot, portStates, indent);
    }
    if (slot.type === "action" && (slot.subtype === "cw" || slot.subtype === "ccw")) {
        return directionLines(slot, portStates, indent);
    }
    if (slot.type === "action" && slot.subtype === "motorStop") {
        return motorStopLines(slot, portStates, indent);
    }
    if (slot.type === "action" && slot.subtype === "position") {
        return positionLines(slot, portStates, indent);
    }
    if (slot.type === "action" && slot.subtype === "lights") {
        return lightLines(slot, indent);
    }
    if (slot.type === "input" && slot.subtype === "time") {
        return timeLines(slot, indent, test);
    }
    if (slot.type === "input" && slot.subtype === "button") {
        return buttonLines(slot, portStates, indent, test);
    }
    if (slot.type === "input" && slot.subtype === "color") {
        return colorLines(slot, portStates, indent, test, simplifyColors);
    }
    return [];
};

/** Pause after each action when Settings > Sense > "Wait 1 second after each action" is on */
export const AUTO_WAIT_MS = 1000;

/**
 * Whether a step gets the auto-wait: action steps do, unless the next step
 * is already a Wait step
 *
 * @param {Object} slot - This step
 * @param {Object} next - The step after it
 * @returns {boolean} Add the pause
 */
export const needsAutoWait = (slot, next) =>
    slot?.type === "action" && !(next?.type === "input" && next?.subtype === "time");

/** Choices for Settings > Actions > the default pause length */
export const AUTO_WAIT_DEFAULTS = [1, 2, 3];

/**
 * Seconds of this step's auto-wait: the Settings default unless the pause was
 * changed from the Run Menu (stored on the step as autoWaitSeconds). 0 means
 * the pause was deleted from this step: no pause.
 *
 * @param {Object} slot - An action step
 * @param {number} [defaultSeconds] - Settings > Actions default (1, 2 or 3)
 * @returns {number} Whole seconds, 0 or more
 */
export const autoWaitSeconds = (slot, defaultSeconds = AUTO_WAIT_MS / 1000) => {
    const seconds = Number(slot?.autoWaitSeconds);
    if (slot?.autoWaitSeconds !== undefined && slot?.autoWaitSeconds !== null && Number.isInteger(seconds) && seconds >= 0) {
        return seconds;
    }
    return AUTO_WAIT_DEFAULTS.includes(defaultSeconds) ? defaultSeconds : AUTO_WAIT_MS / 1000;
};

const autoWaitLines = (indent, seconds = 1) => [
    `${indent}# Auto-wait: ${seconds} ${seconds === 1 ? "second" : "seconds"} after this action`,
    `${indent}await runloop.sleep_ms(${seconds * 1000})`,
];

/**
 * Generates Python code for the whole program (Play)
 *
 * @param {Array} slots - Array of slot configurations
 * @param {Object} portStates - Current port connection states
 * @param {Object} options - Generation options (see slotToLines)
 * @returns {string} Generated Python code
 */
const generatePythonCode = (slots, portStates = {}, options = {}) => {
    const code = [...getImportLines(slots), "", "async def main():"];
    const endOfRun = endOfRunLines(options.endOfRun, programMotorPorts(slots, portStates), INDENT);
    code.push(...endOfRun.before);

    slots.forEach((slot, index) => {
        const slotCode = slotToLines(slot, portStates, { ...options, test: false });
        if (slotCode.length > 0) {
            code.push(`${INDENT}# ORBITSlot_${index + 1}`);
            code.push(`${INDENT}print("ORBITSlot_${index + 1}")`);
            code.push(...slotCode);
            const pause = autoWaitSeconds(slot, options.autoWaitDefault);
            if (options.autoWait && pause > 0 && needsAutoWait(slot, slots[index + 1])) {
                code.push(...autoWaitLines(INDENT, pause));
            }
        }
    });

    code.push(...endOfRun.after);

    code.push("");
    code.push("runloop.run(main())");

    const finalCode = code.join("\n");
    console.log("generatePythonCode: Final code:\n", finalCode);
    return finalCode;
};

/**
 * Generates Python code for a single step (Test)
 *
 * @param {Object} slot - Slot configuration
 * @param {Object} portStates - Current port connection states
 * @param {Object} options - Generation options (see slotToLines)
 * @returns {string|undefined} Generated Python code, or undefined for an empty slot
 */
const generateSlotCode = (slot, portStates = {}, options = {}) => {
    if (!slot || !slot.type) {
        return undefined;
    }

    const code = [
        ...getImportLines([slot]),
        "",
        "async def main():",
        ...slotToLines(slot, portStates, { ...options, test: true }),
    ];
    if (slot.type === "action") {
        // A tested action runs briefly before the program ends; with the
        // auto-wait on it runs for its pause, as in Play (0 if deleted)
        const ms = options.autoWait ? autoWaitSeconds(slot, options.autoWaitDefault) * 1000 : 500;
        code.push(`${INDENT}await runloop.sleep_ms(${ms})`);
    }
    code.push("");
    code.push("runloop.run(main())");

    const finalCode = code.join("\n");
    console.log("generateSlotCode: Final code:\n", finalCode);
    return finalCode;
};

export { generatePythonCode, generateSlotCode, slotToLines };
