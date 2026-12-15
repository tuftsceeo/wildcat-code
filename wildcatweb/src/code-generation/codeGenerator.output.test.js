/**
 * Characterization tests: the generated Python for sample programs must not
 * change unless a change is intended. Update snapshots only on purpose.
 */
import { generatePythonCode, generateSlotCode } from "./codeGenerator";

const MOTOR = 0x30;
const FORCE = 0x3c;
const COLOR = 0x3d;

const portStates = {
    A: { deviceType: MOTOR },
    B: { type: MOTOR },
    C: { deviceType: FORCE },
    D: { deviceType: COLOR },
};

const slots = [
    {
        type: "action",
        subtype: "motor",
        configuration: [
            { port: "A", speed: 500 },
            { port: "B", speed: -1000 },
            { port: "E", speed: 250 },
        ],
    },
    { type: "input", subtype: "time", configuration: { seconds: 3 } },
    { type: "action", subtype: "motor", configuration: { port: "A", speed: 0 } },
    { type: "input", subtype: "button", configuration: { port: "C", waitCondition: "pressed" } },
    { type: "input", subtype: "button", configuration: { port: "C", waitCondition: "released" } },
    { type: "input", subtype: "color", configuration: { port: "D", color: "teal" } },
    { type: "input", subtype: "color", configuration: { port: "F", color: "red" } },
    null,
    { type: "special", subtype: "stop", isStopInstruction: true },
];

beforeAll(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "warn").mockImplementation(() => {});
});

afterAll(() => {
    jest.restoreAllMocks();
});

test("Play program output is stable", () => {
    expect(generatePythonCode(slots, portStates)).toMatchSnapshot();
});

test("Play program with no port states is stable", () => {
    expect(generatePythonCode(slots)).toMatchSnapshot();
});

test.each(slots.filter(Boolean).map((slot, i) => [i, slot]))(
    "Test output for sample slot %i is stable",
    (i, slot) => {
        expect(generateSlotCode(slot, portStates)).toMatchSnapshot();
    },
);

describe("Simplify colors (#33)", () => {
    const tealStep = { type: "input", subtype: "color", configuration: { port: "D", color: "teal" } };
    const allOn = { blues: true, pinkRed: true, orangeYellow: true };

    test("a saved Teal step waits for any blue when blues are merged", () => {
        const code = generatePythonCode([tealStep], portStates, { simplifyColors: allOn });
        expect(code).toContain(
            "while color_sensor.color(port.D) not in (color.BLUE, color.AZURE, color.TURQUOISE):",
        );
        expect(code).toContain("detects BLUE, AZURE or TURQUOISE");
    });

    test("pink waits for red or pink in Test", () => {
        const pinkStep = { ...tealStep, configuration: { port: "D", color: "pink" } };
        const code = generateSlotCode(pinkStep, portStates, { simplifyColors: allOn });
        expect(code).toContain("not in (color.RED, color.MAGENTA):");
    });

    test("an unmerged color keeps the single comparison", () => {
        const greenStep = { ...tealStep, configuration: { port: "D", color: "green" } };
        const code = generatePythonCode([greenStep], portStates, { simplifyColors: allOn });
        expect(code).toContain("while color_sensor.color(port.D) != color.GREEN:");
    });
});
