import { applyDrop, acceptsDrop } from "./applyDrop";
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
        expect(applyDrop(s, tray("speed", "slow"), 0)[0]).toEqual({ kind: "motor", direction: "forward", speed: "slow" });
    });
    test("speed is refused on empty, stop and other steps", () => {
        const s = emptySteps(); s[1] = { kind: "stop" }; s[2] = { kind: "time", seconds: 3 };
        [0, 1, 2].forEach((i) => expect(applyDrop(s, tray("speed", "fast"), i)).toBeNull());
        expect(acceptsDrop(s, tray("speed", "fast"), 0)).toBe(false);
    });
    test("color, button, time replace the target", () => {
        const s = emptySteps(); s[0] = fwdFast;
        expect(applyDrop(s, tray("color", "red"), 0)[0]).toEqual({ kind: "color", color: "red" });
        expect(applyDrop(s, tray("button", "press"), 0)[0]).toEqual({ kind: "button", button: "press" });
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
