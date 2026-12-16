import { applyDrop, acceptsDrop, validTargets } from "./applyDrop";
import { emptySteps } from "../model";

const tray = (cardType, value) => ({ from: "tray", cardType, value });
const fwdFast = { kind: "motor", direction: "forward", speed: "fast" };

describe("applyDrop from tray", () => {
    test("direction onto empty makes a motor step with no speed", () => {
        expect(applyDrop(emptySteps(), tray("direction", "forward"), 0)[0]).toEqual({ kind: "motor", direction: "forward", speed: null });
    });
    test("direction onto a motor step keeps its speed", () => {
        const s = emptySteps(); s[1] = fwdFast;
        expect(applyDrop(s, tray("direction", "backward"), 1)[1]).toEqual({ kind: "motor", direction: "backward", speed: "fast" });
    });
    test("direction onto a non-motor step resets speed", () => {
        const s = emptySteps(); s[1] = { kind: "color", color: "red" };
        expect(applyDrop(s, tray("direction", "forward"), 1)[1].speed).toBeNull();
    });
    test("stop-motor makes a stop step", () => {
        const s = emptySteps(); s[0] = fwdFast;
        expect(applyDrop(s, tray("direction", "stop-motor"), 0)[0]).toEqual({ kind: "stop" });
    });
    test("speed sets the speed of a motor step", () => {
        const s = emptySteps(); s[0] = { kind: "motor", direction: "forward", speed: null };
        expect(applyDrop(s, tray("speed", "slow"), { index: 0, part: "spot" })[0]).toEqual({ kind: "motor", direction: "forward", speed: "slow" });
    });
    test("speed is refused on empty, stop and other steps", () => {
        const s = emptySteps(); s[1] = { kind: "stop" }; s[2] = { kind: "time", seconds: 3 };
        [0, 1, 2].forEach((i) => expect(applyDrop(s, tray("speed", "fast"), i)).toBeNull());
        expect(acceptsDrop(s, tray("speed", "fast"), 0)).toBe(false);
    });
    test("time replaces the target; colour and button refuse a motor step", () => {
        const s = emptySteps(); s[0] = fwdFast;
        expect(applyDrop(s, tray("color", "red"), 0)).toBeNull();
        expect(applyDrop(s, tray("button", "press"), 0)).toBeNull();
        expect(applyDrop(s, tray("time", "timer"), 0)[0]).toEqual({ kind: "time", seconds: 3 });
    });
    test("tray tile released away from slots does nothing", () => {
        expect(applyDrop(emptySteps(), tray("color", "red"), null)).toBeNull();
    });
    test("does not mutate input", () => {
        const s = emptySteps();
        applyDrop(s, tray("color", "red"), 0);
        expect(s[0]).toBeNull();
    });
});

describe("applyDrop from slot", () => {
    test("moves to an empty slot", () => {
        const s = emptySteps(); s[2] = fwdFast;
        const n = applyDrop(s, { from: "slot", index: 2 }, 3);
        expect(n[2]).toBeNull(); expect(n[3]).toEqual(fwdFast);
    });
    test("swaps with an occupied slot", () => {
        const s = emptySteps(); s[0] = fwdFast; s[1] = { kind: "stop" };
        const n = applyDrop(s, { from: "slot", index: 0 }, 1);
        expect(n[0]).toEqual({ kind: "stop" }); expect(n[1]).toEqual(fwdFast);
    });
    test("own slot changes nothing", () => {
        const s = emptySteps(); s[0] = fwdFast;
        expect(applyDrop(s, { from: "slot", index: 0 }, 0)).toBeNull();
        expect(acceptsDrop(s, { from: "slot", index: 0 }, 0)).toBe(false);
    });
    test("released away from slots removes the step", () => {
        const s = emptySteps(); s[4] = fwdFast;
        expect(applyDrop(s, { from: "slot", index: 4 }, null)[4]).toBeNull();
    });
});

const spot = (index) => ({ index, part: "spot" });
const slot = (index) => ({ index, part: "slot" });
const ON = { componentIcons: true };
const OFF = { componentIcons: false };

describe("spec 5: drop rules at both settings", () => {
    test.each([ON, OFF])("thing cards land on empty slots (%o)", (o) => {
        expect(applyDrop(emptySteps(), tray("direction", "forward"), slot(0), o)[0]).toEqual({ kind: "motor", direction: "forward", speed: null });
        expect(applyDrop(emptySteps(), tray("direction", "stop-motor"), slot(0), o)[0]).toEqual({ kind: "stop" });
        expect(applyDrop(emptySteps(), tray("time", "timer"), slot(0), o)[0]).toEqual({ kind: "time", seconds: 3 });
    });
    test.each([ON, OFF])("direction onto a motor step keeps speed (%o)", (o) => {
        const s = emptySteps(); s[0] = fwdFast;
        expect(applyDrop(s, tray("direction", "backward"), slot(0), o)[0]).toEqual({ kind: "motor", direction: "backward", speed: "fast" });
    });
    test.each([ON, OFF])("speed lands only in a direction card's spot (%o)", (o) => {
        const s = emptySteps(); s[0] = { kind: "motor", direction: "forward", speed: null }; s[1] = { kind: "stop" }; s[2] = { kind: "time", seconds: 3 };
        expect(applyDrop(s, tray("speed", "fast"), spot(0), o)[0].speed).toBe("fast");
        expect(applyDrop(s, tray("speed", "fast"), slot(0), o)).toBeNull();
        [slot(1), spot(1), spot(2), slot(3), null].forEach((t) => expect(applyDrop(s, tray("speed", "fast"), t, o)).toBeNull());
    });
    test("speed refused when the speed card type is hidden", () => {
        const s = emptySteps(); s[0] = fwdFast;
        expect(applyDrop(s, tray("speed", "slow"), spot(0), { hidden: { speed: true } })).toBeNull();
    });
});

describe("spec 6a: Component icons OFF", () => {
    test("colour/button on an empty slot makes a step", () => {
        expect(applyDrop(emptySteps(), tray("color", "red"), slot(0), OFF)[0]).toEqual({ kind: "color", color: "red" });
        expect(applyDrop(emptySteps(), tray("button", "press"), slot(0), OFF)[0]).toEqual({ kind: "button", button: "press" });
    });
    test("same family replaces the value; other filled steps refuse", () => {
        const s = emptySteps(); s[0] = { kind: "color", color: "red" }; s[1] = { kind: "button", button: "press" }; s[2] = fwdFast;
        expect(applyDrop(s, tray("color", "blue"), slot(0), OFF)[0]).toEqual({ kind: "color", color: "blue" });
        expect(applyDrop(s, tray("button", "not-pressed"), slot(1), OFF)[1]).toEqual({ kind: "button", button: "not-pressed" });
        expect(applyDrop(s, tray("color", "blue"), slot(1), OFF)).toBeNull();
        expect(applyDrop(s, tray("color", "blue"), slot(2), OFF)).toBeNull();
        expect(applyDrop(s, tray("button", "press"), slot(0), OFF)).toBeNull();
    });
    test("dragging the value out removes the step", () => {
        const s = emptySteps(); s[0] = { kind: "color", color: "red" };
        expect(applyDrop(s, { from: "slot", index: 0, part: "value" }, null, OFF)[0]).toBeNull();
    });
    test("targets: empty slots and same-family steps, whole slot", () => {
        const s = emptySteps(); s[0] = { kind: "color", color: "red" }; s[1] = { kind: "button", button: "press" }; s[2] = fwdFast;
        expect(validTargets(s, tray("color", "blue"), OFF)).toEqual([slot(0), slot(3), slot(4), slot(5)]);
    });
});

describe("spec 6b: Component icons ON", () => {
    test("colour on an empty slot makes a sensor step with the value", () => {
        expect(applyDrop(emptySteps(), tray("color", "red"), slot(0), ON)[0]).toEqual({ kind: "color", color: "red" });
    });
    test("matching sensor spot replaces / fills the value; mismatched or motor refuses", () => {
        const s = emptySteps(); s[0] = { kind: "color", color: null }; s[1] = { kind: "button", button: "press" }; s[2] = fwdFast;
        expect(applyDrop(s, tray("color", "blue"), spot(0), ON)[0]).toEqual({ kind: "color", color: "blue" });
        expect(applyDrop(s, tray("button", "not-pressed"), spot(1), ON)[1].button).toBe("not-pressed");
        expect(applyDrop(s, tray("color", "blue"), slot(0), ON)).toBeNull();
        expect(applyDrop(s, tray("color", "blue"), spot(1), ON)).toBeNull();
        expect(applyDrop(s, tray("color", "blue"), spot(2), ON)).toBeNull();
    });
    test("dragging the value out leaves the sensor with an empty spot", () => {
        const s = emptySteps(); s[0] = { kind: "button", button: "press" };
        expect(applyDrop(s, { from: "slot", index: 0, part: "value" }, null, ON)[0]).toEqual({ kind: "button", button: null });
    });
    test("dragging the sensor card removes the whole step", () => {
        const s = emptySteps(); s[0] = { kind: "color", color: "red" };
        expect(applyDrop(s, { from: "slot", index: 0, part: "card" }, null, ON)[0]).toBeNull();
    });
    test("a value moves from one sensor spot to another", () => {
        const s = emptySteps(); s[0] = { kind: "color", color: "red" }; s[1] = { kind: "color", color: null };
        const n = applyDrop(s, { from: "slot", index: 0, part: "value" }, spot(1), ON);
        expect(n[0]).toEqual({ kind: "color", color: null }); expect(n[1]).toEqual({ kind: "color", color: "red" });
    });
    test("targets: empty slots plus matching sensor spots", () => {
        const s = emptySteps(); s[0] = { kind: "color", color: null }; s[1] = { kind: "button", button: "press" }; s[2] = fwdFast;
        expect(validTargets(s, tray("color", "blue"), ON)).toEqual([spot(0), slot(3), slot(4), slot(5)]);
        expect(validTargets(s, tray("button", "press"), ON)).toEqual([spot(1), slot(3), slot(4), slot(5)]);
    });
});

describe("value drags out of motor steps", () => {
    test("speed out clears the speed", () => {
        const s = emptySteps(); s[0] = fwdFast;
        expect(applyDrop(s, { from: "slot", index: 0, part: "value" }, null)[0]).toEqual({ kind: "motor", direction: "forward", speed: null });
    });
    test("speed moves to another motor spot", () => {
        const s = emptySteps(); s[0] = fwdFast; s[1] = { kind: "motor", direction: "backward", speed: null };
        const n = applyDrop(s, { from: "slot", index: 0, part: "value" }, spot(1));
        expect(n[0].speed).toBeNull(); expect(n[1].speed).toBe("fast");
    });
    test("timer has no separate value; part value acts on the card", () => {
        const s = emptySteps(); s[0] = { kind: "time", seconds: 5 };
        expect(applyDrop(s, { from: "slot", index: 0, part: "value" }, null)[0]).toBeNull();
    });
});

describe("validTargets", () => {
    test("speed targets motor spots, not when speed is hidden", () => {
        const s = emptySteps(); s[0] = fwdFast; s[2] = { kind: "stop" }; s[3] = { kind: "motor", direction: "backward", speed: null };
        expect(validTargets(s, tray("speed", "slow"))).toEqual([spot(0), spot(3)]);
        expect(validTargets(s, tray("speed", "slow"), { hidden: { speed: true } })).toEqual([]);
    });
    test("thing cards target whole slots; slot sources skip themselves", () => {
        const s = emptySteps(); s[0] = fwdFast;
        expect(validTargets(s, tray("direction", "forward"))).toHaveLength(6);
        expect(validTargets(s, { from: "slot", index: 0, part: "card" }).map((t) => t.index)).toEqual([1, 2, 3, 4, 5]);
    });
});
