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

describe("Clockwise, Counterclockwise and Stop steps (#36)", () => {
    test("Clockwise runs with the Speed dashboard's clockwise sign (negative)", () => {
        const code = generatePythonCode(
            [{ type: "action", subtype: "cw", configuration: [{ port: "A", speed: -1000 }, { port: "B", speed: -330 }] }],
            portStates,
        );
        expect(code).toContain("    motor.run(port.A, -1000)");
        expect(code).toContain("    motor.run(port.B, -330)");
    });

    test("Counterclockwise runs positive, whatever sign was stored", () => {
        const code = generatePythonCode(
            [{ type: "action", subtype: "ccw", configuration: [{ port: "A", speed: -660 }] }],
            portStates,
        );
        expect(code).toContain("    motor.run(port.A, 660)");
    });

    test("Stop stops only the motors marked stop", () => {
        const code = generateSlotCode(
            { type: "action", subtype: "motorStop", configuration: [{ port: "A", stop: true }, { port: "B", stop: false }] },
            portStates,
        );
        expect(code).toContain("    motor.stop(port.A)");
        expect(code).not.toContain("port.B");
        expect(code).toContain("    await runloop.sleep_ms(500)");
    });

    test("an unplugged motor is skipped", () => {
        const code = generatePythonCode(
            [{ type: "action", subtype: "cw", configuration: [{ port: "E", speed: -330 }] }],
            portStates,
        );
        expect(code).toContain("# Motor E is disconnected or not detected");
        expect(code).not.toContain("motor.run(port.E");
    });
});

describe("Hub light step (#37)", () => {
    test("a color lights the power button and imports light and color", () => {
        const code = generatePythonCode([{ type: "action", subtype: "lights", configuration: { color: "teal" } }], portStates);
        expect(code).toContain("from hub import light, port, sound");
        expect(code).toContain("import color\n");
        expect(code).toContain("    light.color(light.POWER, color.TURQUOISE)");
    });

    test("Off turns the light off", () => {
        const code = generateSlotCode({ type: "action", subtype: "lights", configuration: { color: "off" } }, portStates);
        expect(code).toContain("    light.color(light.POWER, color.BLACK)");
        expect(code).not.toContain("light.off");
    });

    test("color is imported once with a color sensor step too", () => {
        const code = generatePythonCode(
            [
                { type: "action", subtype: "lights", configuration: { color: "red" } },
                { type: "input", subtype: "color", configuration: { port: "D", color: "red" } },
            ],
            portStates,
        );
        expect(code.match(/^import color$/gm)).toHaveLength(1);
    });

    test("programs without a light step keep the old hub import", () => {
        expect(generatePythonCode(slots, portStates)).toContain("from hub import port, sound");
    });
});
