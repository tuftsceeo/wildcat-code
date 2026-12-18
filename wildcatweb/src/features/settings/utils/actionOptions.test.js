import {
    DEFAULT_ACTION_OPTIONS,
    normalizeActionOptions,
    toggleActionOption,
    getActionOptionLock,
    BUILT_ACTION_OPTIONS,
} from "./actionOptions";

describe("normalizeActionOptions", () => {
    test("returns the default for missing or empty values", () => {
        expect(normalizeActionOptions(undefined)).toEqual(DEFAULT_ACTION_OPTIONS);
        expect(normalizeActionOptions({})).toEqual(DEFAULT_ACTION_OPTIONS);
    });

    test("turns Stop on when Clockwise or Counterclockwise is on", () => {
        expect(normalizeActionOptions({ cw: true }).stop).toBe(true);
        expect(normalizeActionOptions({ ccw: true }).stop).toBe(true);
    });

    test("drops unknown keys", () => {
        expect(normalizeActionOptions({ speed: true, extra: true })).not.toHaveProperty("extra");
    });
});

describe("toggleActionOption", () => {
    test("keeps the last option on", () => {
        const options = normalizeActionOptions({ speed: true });
        expect(getActionOptionLock(options, "speed")).toBe("lastOption");
        expect(toggleActionOption(options, "speed").speed).toBe(true);
    });

    test("turning on Clockwise turns on Stop and locks it", () => {
        const options = toggleActionOption(DEFAULT_ACTION_OPTIONS, "cw");
        expect(options.stop).toBe(true);
        expect(getActionOptionLock(options, "stop")).toBe("needsStop");
        expect(toggleActionOption(options, "stop").stop).toBe(true);
    });

    test("Stop unlocks once Clockwise and Counterclockwise are off", () => {
        let options = toggleActionOption(DEFAULT_ACTION_OPTIONS, "cw");
        options = toggleActionOption(options, "cw");
        expect(getActionOptionLock(options, "stop")).toBe(null);
        expect(toggleActionOption(options, "stop").stop).toBe(false);
    });
});

describe("options whose step isn't built yet", () => {
    test("can't be turned on", () => {
        expect(getActionOptionLock(DEFAULT_ACTION_OPTIONS, "lights", ["speed"])).toBe("comingSoon");
        expect(toggleActionOption(DEFAULT_ACTION_OPTIONS, "lights", ["speed"]).lights).toBe(false);
    });

    test("Speed is always built", () => {
        expect(BUILT_ACTION_OPTIONS).toContain("speed");
    });
});

describe("Motor position (#38)", () => {
    test("is built and can be turned on", () => {
        expect(BUILT_ACTION_OPTIONS).toContain("position");
        expect(toggleActionOption(DEFAULT_ACTION_OPTIONS, "position", BUILT_ACTION_OPTIONS).position).toBe(true);
    });
    test("stays off by default until tested on a hub", () => {
        expect(DEFAULT_ACTION_OPTIONS.position).toBe(false);
    });
});
