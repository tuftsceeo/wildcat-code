import { DEFAULT_DISPLAY_OPTIONS, normalizeDisplayOptions, setDisplayOption } from "./displayOptions";

describe("displayOptions", () => {
    it("defaults to less: no angle, quarter turns, no status text, no ✕", () => {
        expect(DEFAULT_DISPLAY_OPTIONS.position).toEqual({
            angle: "hidden",
            steps: "quarter",
            statusText: false,
            leaveOut: false,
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
        expect(result).toEqual({
            position: { angle: "fraction", steps: "eighth", statusText: true, leaveOut: true },
        });
    });

    it("sets one value and ignores invalid ones", () => {
        const degrees = setDisplayOption(DEFAULT_DISPLAY_OPTIONS, "position", "angle", "degrees");
        expect(degrees.position.angle).toBe("degrees");
        expect(degrees.position.steps).toBe("quarter");
        expect(setDisplayOption(degrees, "position", "angle", "nope").position.angle).toBe("hidden");
        expect(setDisplayOption(degrees, "position", "missing", true)).toEqual(degrees);
        expect(setDisplayOption(degrees, "missing", "angle", "degrees")).toEqual(degrees);
    });
});
