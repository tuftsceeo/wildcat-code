import { READING_PRESETS, PRESET_KEYS, applyReadingPreset, presetDifferences } from "./readingPresets";
import { DEFAULT_DISPLAY_OPTIONS, normalizeDisplayOptions } from "./displayOptions";
import { COMPLEXITY_LEVELS } from "../../../translations/loader";

const pick = (options) => PRESET_KEYS.map(([group, key]) => options[group][key]);

describe("readingPresets", () => {
    it("has a preset for every reading level", () => {
        expect(Object.keys(READING_PRESETS).sort()).toEqual(Object.keys(COMPLEXITY_LEVELS).sort());
    });

    it("matches the table in notes/reading-presets-plan.md", () => {
        // display, angle, statusText, lights, color, captions, portNames
        expect(pick(applyReadingPreset({}, "icon_only"))).toEqual(["dots", "hidden", false, false, false, false, "port"]);
        expect(pick(applyReadingPreset({}, "beginner"))).toEqual(["dots", "hidden", true, true, true, true, "port"]);
        expect(pick(applyReadingPreset({}, "intermediate"))).toEqual(["words", "fraction", true, true, true, true, "port"]);
        expect(pick(applyReadingPreset({}, "advanced"))).toEqual(["words", "fraction", true, true, true, true, "full"]);
        expect(pick(applyReadingPreset({}, "text_only"))).toEqual(["words", "degrees", true, true, true, true, "full"]);
    });

    it("uses only valid values", () => {
        Object.keys(READING_PRESETS).forEach((level) => {
            const applied = applyReadingPreset({}, level);
            expect(normalizeDisplayOptions(applied)).toEqual(applied);
        });
    });

    it("defaults to the Intermediate preset, quarter turns and a 10 second limit", () => {
        expect(applyReadingPreset(DEFAULT_DISPLAY_OPTIONS, "intermediate")).toEqual(DEFAULT_DISPLAY_OPTIONS);
        expect(DEFAULT_DISPLAY_OPTIONS.position.steps).toBe("quarter");
        expect(DEFAULT_DISPLAY_OPTIONS.time.max).toBe(10);
    });

    it("keeps the settings outside the preset", () => {
        const custom = { ...DEFAULT_DISPLAY_OPTIONS, time: { display: "number", max: 60 }, position: { angle: "degrees", steps: "eighth", statusText: false } };
        const applied = applyReadingPreset(custom, "icon_only");
        expect(applied.time).toEqual({ display: "dots", max: 60 });
        expect(applied.position).toEqual({ angle: "hidden", steps: "eighth", statusText: false });
    });

    it("lists the custom choices", () => {
        expect(presetDifferences(DEFAULT_DISPLAY_OPTIONS, "intermediate")).toEqual([]);
        expect(presetDifferences(DEFAULT_DISPLAY_OPTIONS, "advanced")).toEqual([{ group: "labels", key: "portNames" }]);
        const custom = { ...DEFAULT_DISPLAY_OPTIONS, time: { display: "number", max: 60 }, color: { names: false } };
        expect(presetDifferences(custom, "intermediate")).toEqual([
            { group: "time", key: "display" },
            { group: "color", key: "names" },
        ]);
        // time.max and position.steps don't count
        expect(presetDifferences({ ...DEFAULT_DISPLAY_OPTIONS, time: { display: "words", max: 60 } }, "intermediate")).toEqual([]);
    });

    it("ignores an unknown level", () => {
        expect(applyReadingPreset(DEFAULT_DISPLAY_OPTIONS, "nope")).toEqual(DEFAULT_DISPLAY_OPTIONS);
        expect(presetDifferences(DEFAULT_DISPLAY_OPTIONS, "nope")).toEqual([]);
    });
});
