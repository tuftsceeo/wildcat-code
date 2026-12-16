import { paperToSlots, SPEEDS } from "./paperToSlots";
import { generatePythonCode } from "../../code-generation/codeGenerator";
import { PINNED_SIMPLIFY_COLORS } from "./usePaperRun";

const ports = (map) => ({ A: null, B: null, C: null, D: null, E: null, F: null, ...map });
const motor = { deviceType: 0x30 };
const large = { deviceType: 0x31 };

describe("paperToSlots", () => {
    test("mirrors sign per port and uses every connected motor", () => {
        const ps = ports({ A: motor, B: large, E: motor });
        const { slots } = paperToSlots(
            [{ kind: "motor", direction: "forward", speed: "fast" },
             { kind: "motor", direction: "backward", speed: "slow" }],
            ps,
        );
        expect(slots[0]).toEqual({
            type: "action",
            subtype: "motor",
            configuration: [
                { port: "A", speed: -1000 },
                { port: "B", speed: 1000 },
                { port: "E", speed: -1000 },
            ],
        });
        expect(slots[1].configuration).toEqual([
            { port: "A", speed: 330 },
            { port: "B", speed: -330 },
            { port: "E", speed: 330 },
        ]);
    });

    test("speed null defaults to medium; no motor falls back to A", () => {
        const { slots } = paperToSlots(
            [{ kind: "motor", direction: "forward", speed: null }, { kind: "stop" }],
            ports({}),
        );
        expect(slots[0].configuration).toEqual([{ port: "A", speed: -SPEEDS.medium }]);
        expect(slots[1]).toEqual({
            type: "action",
            subtype: "motorStop",
            configuration: [{ port: "A", stop: true }],
        });
    });

    test("detects sensor ports and maps no-color and buttons", () => {
        const ps = ports({ C: { deviceType: 0x3c }, D: { deviceType: 0x3d } });
        const { slots } = paperToSlots(
            [{ kind: "color", color: "no-color" },
             { kind: "button", button: "press" },
             { kind: "button", button: "not-pressed" },
             { kind: "time", seconds: 4 }],
            ps,
        );
        expect(slots[0].configuration).toEqual({ port: "D", color: "unknown" });
        expect(slots[1].configuration).toEqual({ port: "C", waitCondition: "pressed" });
        expect(slots[2].configuration).toEqual({ port: "C", waitCondition: "released" });
        expect(slots[3]).toEqual({ type: "input", subtype: "time", configuration: { seconds: 4 } });
    });

    test("missing sensor uses port A", () => {
        const { slots } = paperToSlots([{ kind: "color", color: "red" }], ports({}));
        expect(slots[0].configuration.port).toBe("A");
    });

    test("skips empty steps and keeps an index map", () => {
        const { slots, stepIndexBySlot } = paperToSlots(
            [null, { kind: "stop" }, null, { kind: "time", seconds: 1 }, null, null],
            ports({}),
        );
        expect(slots).toHaveLength(2);
        expect(stepIndexBySlot).toEqual([1, 3]);
    });

    test("generated code merges the blue group", () => {
        const ps = ports({ A: motor, B: { deviceType: 0x3d } });
        const { slots } = paperToSlots(
            [{ kind: "motor", direction: "forward", speed: "fast" }, { kind: "color", color: "blue" }],
            ps,
        );
        const code = generatePythonCode(slots, ps, { simplifyColors: PINNED_SIMPLIFY_COLORS });
        expect(code).toContain("motor.run(port.A, -1000)");
        expect(code).toMatch(/color_sensor\.color\(port\.B\) not in \(color\.BLUE, color\.AZURE, color\.TURQUOISE\)/);
    });
});

describe("incomplete steps (spec 6b)", () => {
    const { runCheck: rc, paperToSlots: p2s } = require("./paperToSlots");
    const { isIncomplete, incompleteIndexes } = require("../model");
    test("sensor with an empty spot is incomplete and never runs", () => {
        const steps = [{ kind: "color", color: null }, { kind: "button", button: "press" }, null, { kind: "button", button: null }];
        expect(isIncomplete(steps[0])).toBe(true);
        expect(isIncomplete(steps[1])).toBe(false);
        expect(isIncomplete(null)).toBe(false);
        expect(incompleteIndexes(steps)).toEqual([0, 3]);
        expect(rc(steps)).toEqual({ ok: false, incomplete: [0, 3] });
        expect(rc([{ kind: "stop" }]).ok).toBe(true);
        expect(p2s(steps, {}).stepIndexBySlot).toEqual([1]);
    });
});
