import { DEFAULT_DISPLAY_OPTIONS, PORT_NAME_MODES, normalizeDisplayOptions, setDisplayOption } from "./displayOptions";

describe("displayOptions", () => {
    it("defaults to the Intermediate preset: fractions, quarter turns, status text", () => {
        expect(DEFAULT_DISPLAY_OPTIONS.position).toEqual({
            angle: "fraction",
            steps: "quarter",
            statusText: true,
        });
    });

    it("fills in missing or bad values with defaults", () => {
        expect(normalizeDisplayOptions(undefined)).toEqual(DEFAULT_DISPLAY_OPTIONS);
        expect(normalizeDisplayOptions("bad")).toEqual(DEFAULT_DISPLAY_OPTIONS);
        expect(normalizeDisplayOptions({ position: { angle: "radians", steps: 3, statusText: "yes" } })).toEqual(
            DEFAULT_DISPLAY_OPTIONS,
        );
    });

    it("keeps valid values and drops unknown keys", () => {
        const result = normalizeDisplayOptions({
            position: { angle: "fraction", steps: "eighth", statusText: true, leaveOut: true, extra: 1 },
            other: {},
        });
        expect(result.position).toEqual({ angle: "fraction", steps: "eighth", statusText: true });
        expect(result.other).toBeUndefined();
        expect(result.lights).toEqual(DEFAULT_DISPLAY_OPTIONS.lights);
    });

    it("sets one value and ignores invalid ones", () => {
        const degrees = setDisplayOption(DEFAULT_DISPLAY_OPTIONS, "position", "angle", "degrees");
        expect(degrees.position.angle).toBe("degrees");
        expect(degrees.position.steps).toBe("quarter");
        expect(setDisplayOption(degrees, "position", "angle", "nope").position.angle).toBe("fraction");
        expect(setDisplayOption(degrees, "position", "missing", true)).toEqual(degrees);
        expect(setDisplayOption(degrees, "missing", "angle", "degrees")).toEqual(degrees);
    });

    it("defaults to words for Lights and the sense steps (Intermediate)", () => {
        expect(DEFAULT_DISPLAY_OPTIONS.lights).toEqual({ labels: true });
        expect(DEFAULT_DISPLAY_OPTIONS.time).toEqual({ display: "words", max: 10 });
        expect(DEFAULT_DISPLAY_OPTIONS.color).toEqual({ names: true });
    });

    it("has no option to hide critical sight words", () => {
        // PRESSED / RELEASED and STOP / KEEP GOING always show
        expect(DEFAULT_DISPLAY_OPTIONS.button).toBeUndefined();
        expect(DEFAULT_DISPLAY_OPTIONS.stop).toBeUndefined();
        const old = normalizeDisplayOptions({ button: { words: false }, stop: { words: false } });
        expect(old.button).toBeUndefined();
        expect(old.stop).toBeUndefined();
        expect(PORT_NAME_MODES).not.toContain("letter");
    });

    it("checks number choices too", () => {
        expect(setDisplayOption(DEFAULT_DISPLAY_OPTIONS, "time", "max", 60).time.max).toBe(60);
        expect(setDisplayOption(DEFAULT_DISPLAY_OPTIONS, "time", "max", 30).time.max).toBe(10);
    });
});

describe("senseOptions", () => {
    // eslint-disable-next-line global-require
    const { DEFAULT_SENSE_OPTIONS, normalizeSenseOptions, toggleSenseOption, isLastSenseOption } = require("./senseOptions");

    it("defaults to all sense steps on", () => {
        expect(DEFAULT_SENSE_OPTIONS).toEqual({ time: true, button: true, color: true });
        expect(normalizeSenseOptions(undefined)).toEqual(DEFAULT_SENSE_OPTIONS);
        expect(normalizeSenseOptions({ time: false })).toEqual({ time: false, button: true, color: true });
    });

    it("keeps at least one on", () => {
        expect(normalizeSenseOptions({ time: false, button: false, color: false })).toEqual(DEFAULT_SENSE_OPTIONS);
        const one = { time: true, button: false, color: false };
        expect(isLastSenseOption(one, "time")).toBe(true);
        expect(toggleSenseOption(one, "time")).toEqual(one);
        expect(toggleSenseOption(one, "color")).toEqual({ time: true, button: false, color: true });
    });
});

describe("labels (Settings > Reading)", () => {
    // eslint-disable-next-line global-require
    const { portName, showCaptions } = require("./displayOptions");

    it("defaults to PORT + letter and captions (Intermediate)", () => {
        expect(DEFAULT_DISPLAY_OPTIONS.labels).toEqual({ portNames: "port", captions: true });
        expect(portName("MOTOR A", "A", DEFAULT_DISPLAY_OPTIONS)).toBe("A");
        expect(showCaptions(DEFAULT_DISPLAY_OPTIONS)).toBe(true);
    });

    it("full names, and no captions when turned off", () => {
        const on = setDisplayOption(setDisplayOption(DEFAULT_DISPLAY_OPTIONS, "labels", "portNames", "full"), "labels", "captions", false);
        expect(portName("MOTOR A", "A", on)).toBe("MOTOR A");
        expect(showCaptions(on)).toBe(false);
        expect(portName("MOTOR A", "A", undefined)).toBe("A");
    });

    it("the chip always comes with PORT: an older letter-only choice becomes PORT + letter", () => {
        const { normalizeDisplayOptions } = require("./displayOptions");
        expect(normalizeDisplayOptions({ labels: { portNames: "letter" } }).labels.portNames).toBe("port");
        expect(normalizeDisplayOptions({ labels: { portNames: "full" } }).labels.portNames).toBe("full");
    });
});
