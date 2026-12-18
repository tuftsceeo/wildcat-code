/**
 * Characterization tests: the generated Python for sample programs must not
 * change unless a change is intended. Update snapshots only on purpose.
 */
import { generatePythonCode, generateSlotCode, autoWaitSeconds } from "./codeGenerator";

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

describe("Motor position step (#38)", () => {
    const one = { type: "action", subtype: "position", configuration: [{ port: "A", position: 90 }] };
    const two = { type: "action", subtype: "position", configuration: [{ port: "A", position: 180 }, { port: "B", position: -45 }] };

    test("one motor turns to its angle and the step waits", () => {
        const code = generateSlotCode(one, portStates);
        expect(code).toContain("    await motor.run_to_absolute_position(port.A, 90, 660, direction=motor.SHORTEST_PATH)");
    });

    test("two motors move together; the step waits for both", () => {
        const code = generatePythonCode([two], portStates);
        expect(code).toContain(
            [
                "    move_A = motor.run_to_absolute_position(port.A, -180, 660, direction=motor.SHORTEST_PATH)",
                "    move_B = motor.run_to_absolute_position(port.B, -45, 660, direction=motor.SHORTEST_PATH)",
                "    await move_A",
                "    await move_B",
            ].join("\n"),
        );
    });

    test("an unplugged motor is skipped", () => {
        const code = generateSlotCode({ type: "action", subtype: "position", configuration: [{ port: "E", position: 45 }] }, portStates);
        expect(code).toContain("# Motor E is disconnected or not detected");
        expect(code).not.toContain("run_to_absolute_position");
    });
});

describe("End of run", () => {
    const program = [
        { type: "action", subtype: "motor", configuration: [{ port: "B", speed: 500 }] },
        { type: "action", subtype: "position", configuration: [{ port: "A", position: 90 }] },
        { type: "action", subtype: "lights", configuration: { color: "red" } },
    ];

    test("Stay (default) adds nothing", () => {
        expect(generatePythonCode(program, portStates)).toBe(generatePythonCode(program, portStates, { endOfRun: "stay" }));
        expect(generatePythonCode(program, portStates)).not.toContain("End of run");
    });

    test("Back to 0 turns every motor the program uses to 0 at the end", () => {
        const code = generatePythonCode(program, portStates, { endOfRun: "zero" });
        expect(code).toContain(
            [
                "    # End of run: motors go back to 0",
                "    move_A = motor.run_to_absolute_position(port.A, 0, 660, direction=motor.SHORTEST_PATH)",
                "    move_B = motor.run_to_absolute_position(port.B, 0, 660, direction=motor.SHORTEST_PATH)",
                "    await move_A",
                "    await move_B",
                "",
                "runloop.run(main())",
            ].join("\n"),
        );
    });

    test("Back to start remembers where each motor started", () => {
        const code = generatePythonCode(program, portStates, { endOfRun: "start" });
        expect(code).toContain(
            [
                "async def main():",
                "    # Remember where the motors start",
                "    start_A = motor.absolute_position(port.A)",
                "    start_B = motor.absolute_position(port.B)",
                "    # ORBITSlot_1",
            ].join("\n"),
        );
        expect(code).toContain("    move_A = motor.run_to_absolute_position(port.A, start_A, 660, direction=motor.SHORTEST_PATH)");
    });

    test("No motors, nothing added; Test never adds it", () => {
        const lightsOnly = [{ type: "action", subtype: "lights", configuration: { color: "red" } }];
        expect(generatePythonCode(lightsOnly, portStates, { endOfRun: "zero" })).not.toContain("End of run");
        expect(generateSlotCode(program[1], portStates, { endOfRun: "zero" })).not.toContain("End of run");
    });
});

describe("Auto-wait: a pause after each action (Settings > Actions)", () => {
    const speed = { type: "action", subtype: "motor", configuration: [{ port: "A", speed: 500 }] };
    const stopA = { type: "action", subtype: "motorStop", configuration: [{ port: "A", stop: true }] };
    const light = { type: "action", subtype: "lights", configuration: { color: "red" } };
    const wait = { type: "input", subtype: "time", configuration: { seconds: 2 } };
    const end = { type: "special", subtype: "stop", isStopInstruction: true };
    const pauses = (code) => code.split("\n").filter((line) => line.includes("sleep_ms(1000)")).length;

    it("is off by default: no extra pauses", () => {
        expect(pauses(generatePythonCode([speed, stopA, end], portStates))).toBe(0);
    });

    it("adds a pause after each action", () => {
        const code = generatePythonCode([speed, stopA, light, end], portStates, { autoWait: true });
        expect(pauses(code)).toBe(3);
        const lines = code.split("\n").map((line) => line.trim());
        const run = lines.indexOf("motor.run(port.A, 500)");
        expect(lines.slice(run + 1, run + 3)).toEqual(["# Auto-wait: 1 second after this action", "await runloop.sleep_ms(1000)"]);
    });

    it("skips the pause when the next step is already a Wait, and never adds one after a sense step", () => {
        const code = generatePythonCode([speed, wait, stopA, end], portStates, { autoWait: true });
        expect(pauses(code)).toBe(1); // after Stop only
    });

    it("Test of an action runs for the same second", () => {
        expect(generateSlotCode(speed, portStates, { autoWait: true })).toContain("await runloop.sleep_ms(1000)");
        expect(generateSlotCode(speed, portStates)).toContain("await runloop.sleep_ms(500)");
        expect(generateSlotCode(wait, portStates, { autoWait: true })).not.toContain("sleep_ms(1000)");
    });

    it("uses a pause changed from the Run Menu (autoWaitSeconds), in Play and Test", () => {
        const longer = { ...speed, autoWaitSeconds: 3 };
        const lines = generatePythonCode([longer, stopA, end], portStates, { autoWait: true }).split("\n").map((line) => line.trim());
        const run = lines.indexOf("motor.run(port.A, 500)");
        expect(lines.slice(run + 1, run + 3)).toEqual(["# Auto-wait: 3 seconds after this action", "await runloop.sleep_ms(3000)"]);
        expect(generateSlotCode(longer, portStates, { autoWait: true })).toContain("await runloop.sleep_ms(3000)");
        expect(generateSlotCode(longer, portStates)).toContain("await runloop.sleep_ms(500)");
        // bad values fall back to the default
        expect(generatePythonCode([{ ...speed, autoWaitSeconds: -2 }, end], portStates, { autoWait: true })).toContain("sleep_ms(1000)");
        expect(generatePythonCode([{ ...speed, autoWaitSeconds: 1.5 }, end], portStates, { autoWait: true })).toContain("sleep_ms(1000)");
    });

    it("a deleted pause (autoWaitSeconds 0) adds nothing in Play, and Test does not wait", () => {
        const none = { ...speed, autoWaitSeconds: 0 };
        const code = generatePythonCode([none, stopA, end], portStates, { autoWait: true, autoWaitDefault: 2 });
        const lines = code.split("\n").map((line) => line.trim());
        const run = lines.indexOf("motor.run(port.A, 500)");
        expect(lines[run + 1]).not.toMatch(/Auto-wait|sleep_ms/);
        expect(code.match(/sleep_ms\(/g)).toHaveLength(1); // after Stop only
        expect(generateSlotCode(none, portStates, { autoWait: true })).toContain("await runloop.sleep_ms(0)");
    });

    it("uses the Settings default (2 seconds) when the step has no pause of its own", () => {
        const lines = generatePythonCode([speed, stopA, end], portStates, { autoWait: true, autoWaitDefault: 2 }).split("\n").map((line) => line.trim());
        const run = lines.indexOf("motor.run(port.A, 500)");
        expect(lines.slice(run + 1, run + 3)).toEqual(["# Auto-wait: 2 seconds after this action", "await runloop.sleep_ms(2000)"]);
        expect(generateSlotCode(speed, portStates, { autoWait: true, autoWaitDefault: 2 })).toContain("await runloop.sleep_ms(2000)");
        // an invalid default falls back to 1 second
        expect(generateSlotCode(speed, portStates, { autoWait: true, autoWaitDefault: 7 })).toContain("await runloop.sleep_ms(1000)");
    });

    it("a step's own pause wins over the default", () => {
        const own = { ...speed, autoWaitSeconds: 4 };
        expect(generatePythonCode([own, end], portStates, { autoWait: true, autoWaitDefault: 2 })).toContain("await runloop.sleep_ms(4000)");
        expect(autoWaitSeconds(own, 2)).toBe(4);
        expect(autoWaitSeconds(speed, 3)).toBe(3);
        expect(autoWaitSeconds({ ...speed, autoWaitSeconds: 0 }, 3)).toBe(0);
    });
});
