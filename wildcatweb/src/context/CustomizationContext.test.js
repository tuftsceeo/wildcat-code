/**
 * @file CustomizationContext.test.js
 * @description Group I: border thickness migration and "Reset all settings".
 */

import React from "react";
import { render, act } from "@testing-library/react";
import {
    CustomizationProvider,
    useCustomization,
    normalizeBorderThickness,
    DEFAULT_CUSTOM_COLORS,
} from "./CustomizationContext";
import { DEFAULT_DISPLAY_OPTIONS } from "../features/settings/utils/displayOptions";
import { presetDifferences } from "../features/settings/utils/readingPresets";

let ctx;
const Probe = () => {
    ctx = useCustomization();
    return null;
};

const renderProvider = () =>
    render(
        <CustomizationProvider>
            <Probe />
        </CustomizationProvider>,
    );

beforeEach(() => {
    localStorage.clear();
    ctx = undefined;
});

describe("normalizeBorderThickness", () => {
    test("maps the old Thin value 0.5 to 2", () => {
        expect(normalizeBorderThickness(0.5)).toBe(2);
    });
    test("keeps the four choices", () => {
        [2, 4, 6, 8].forEach((v) => expect(normalizeBorderThickness(v)).toBe(v));
        expect(normalizeBorderThickness("6")).toBe(6);
    });
    test("falls back to Medium (4) for anything else", () => {
        [undefined, null, 0, 3, "x"].forEach((v) =>
            expect(normalizeBorderThickness(v)).toBe(4),
        );
    });
});

describe("saved border thickness", () => {
    test("an old saved 0.5 loads as Thin (2)", () => {
        localStorage.setItem(
            "customizationSettings",
            JSON.stringify({ borderThickness: 0.5 }),
        );
        renderProvider();
        expect(ctx.borderThickness).toBe(2);
    });
    test("no saved value loads as Medium (4)", () => {
        localStorage.setItem("customizationSettings", JSON.stringify({}));
        renderProvider();
        expect(ctx.borderThickness).toBe(4);
    });
});

describe("resetSettings", () => {
    test("puts every changed setting back to its default", () => {
        renderProvider();
        const stepsBefore = ctx.stepCount;

        act(() => {
            ctx.setReadingLevel("advanced");
            ctx.setTheme("antique");
            ctx.setHighContrast(true);
            ctx.setReduceMotion(true);
            ctx.setBorderThickness(8);
            ctx.setAutoWait(true);
            ctx.setAutoWaitDefault(3);
            ctx.setLittleAnimations(false);
            ctx.setFunSounds(false);
            ctx.setUndoMode("redo");
            ctx.setCustomColors({ primary: "#123456" });
            ctx.setDisplayOptions({
                ...DEFAULT_DISPLAY_OPTIONS,
                time: { ...DEFAULT_DISPLAY_OPTIONS.time, display: "dots" },
            });
            ctx.setStepCount(stepsBefore + 2);
        });
        expect(ctx.littleAnimations).toBe(false);
        expect(ctx.autoWaitDefault).toBe(3);
        expect(ctx.borderThickness).toBe(8);

        act(() => ctx.resetSettings());

        expect(ctx.readingLevel).toBe("intermediate");
        expect(ctx.theme).toBe("retro");
        expect(ctx.highContrast).toBe(false);
        expect(ctx.reduceMotion).toBe(false);
        expect(ctx.borderThickness).toBe(4);
        expect(ctx.autoWait).toBe(false);
        expect(ctx.autoWaitDefault).toBe(1);
        expect(ctx.littleAnimations).toBe(true);
        expect(ctx.animationsOn).toBe(true);
        expect(ctx.funSounds).toBe(true);
        expect(ctx.undoMode).toBe("undo");
        expect(ctx.customColors).toEqual(DEFAULT_CUSTOM_COLORS);
        // Display options match the Intermediate preset: no "(custom)" label
        expect(presetDifferences(ctx.displayOptions, "intermediate")).toEqual([]);
        // Step count sets how many program steps exist; reset leaves it
        expect(ctx.stepCount).toBe(stepsBefore + 2);
    });

    test("saves the defaults to localStorage", () => {
        renderProvider();
        act(() => ctx.setLittleAnimations(false));
        act(() => ctx.resetSettings());
        const saved = JSON.parse(localStorage.getItem("customizationSettings"));
        expect(saved.littleAnimations).toBe(true);
        expect(saved.borderThickness).toBe(4);
        expect(saved.readingLevel).toBe("intermediate");
    });
});
