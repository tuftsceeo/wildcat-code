// Board size follows the app's step count setting (3-10 steps)
import { extraHeight, slotRects, slotRect, goStopOffset, goStopShift, G } from "./layout";
import { followOffset } from "./Tray";
import { fitSteps, emptySteps } from "../model";
import { validTargets } from "../drag/applyDrop";

test("six steps or fewer keep the paper board size", () => {
    expect(extraHeight(3)).toBe(0);
    expect(extraHeight(6)).toBe(0);
});

test("steps 7-10 continue down the STEP column", () => {
    expect(extraHeight(10)).toBeCloseTo(4 * G.STEP_DY);
    const rects = slotRects(10);
    expect(rects).toHaveLength(10);
    expect(rects[9].y).toBeCloseTo(G.STEP_Y0 + 9 * G.STEP_DY);
});

test("fitSteps drops extra steps and pads with empty ones", () => {
    const steps = [{ kind: "stop" }, null, { kind: "time", seconds: 3 }, { kind: "stop" }];
    expect(fitSteps(steps, 3)).toEqual(steps.slice(0, 3));
    expect(fitSteps(steps, 6)).toEqual([...steps, null, null]);
    expect(fitSteps(steps, 4)).toBe(steps);
});

test("drop targets include steps beyond six", () => {
    const targets = validTargets(emptySteps(10), { from: "tray", cardType: "direction", value: "forward" }, {});
    expect(targets.map((t) => t.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test("Go/Stop sit just below the last step for any step count", () => {
    [3, 6, 10].forEach((n) => {
        const last = slotRect(n - 1);
        const goY = G.GO.y + goStopOffset(n);
        expect(goY - (last.y + last.h)).toBeCloseTo(G.GO.y - (slotRect(5).y + slotRect(5).h));
    });
});

test("trays follow the scroll, up to the extra board height", () => {
    expect(followOffset(0, 0.8, 400)).toBe(0);
    expect(followOffset(160, 0.8, 400)).toBeCloseTo(200);
    expect(followOffset(1000, 0.8, 400)).toBe(400);
    expect(followOffset(500, 0.8, 0)).toBe(0);
});

test("Go/Stop nudge left only when they sit beside the divider (fewer than six steps)", () => {
    expect(G.STOP.x + G.STOP.w + goStopShift(3)).toBeLessThan(G.DIV_X[0]);
    expect(goStopShift(6)).toBe(0);
    expect(goStopShift(10)).toBe(0);
});
