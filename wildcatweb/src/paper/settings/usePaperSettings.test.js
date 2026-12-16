import React from "react";
import { render, act } from "@testing-library/react";
import usePaperSettings, {
    loadPaperSettings,
    levelsFromSettings,
    hiddenFromSettings,
} from "./usePaperSettings";
import { PAPER_STORAGE_KEY, getDefaultPaperSettings, setSetting } from "./paperSettings";
import { levelFor, hasSensorIdentity, trayTiles } from "../board/layout";
import { glyphFor } from "../board/Tile";

beforeEach(() => {
    localStorage.clear();
    document.body.classList.remove("high-contrast");
});

describe("levels map", () => {
    test("levelFor reads a string or a per-key map", () => {
        expect(levelFor("paper-color", "color")).toBe("paper-color");
        expect(levelFor(undefined, "color")).toBe("paper");
        const map = { color: "paper-color", sensorIdentity: "paper-color", default: "paper" };
        expect(levelFor(map, "color")).toBe("paper-color");
        expect(levelFor(map, "speed")).toBe("paper");
        expect(levelFor(map, "sensor-identity")).toBe("paper-color");
    });
    test("sensor identity column follows level.sensorIdentity only", () => {
        expect(hasSensorIdentity({ color: "paper-color", default: "paper" })).toBe(false);
        expect(hasSensorIdentity({ sensorIdentity: "paper-color", default: "paper" })).toBe(true);
        expect(hasSensorIdentity("paper")).toBe(false);
    });
    test("unavailable saved levels give the placeholder (no svg)", () => {
        expect(glyphFor("speed", "fast", { speed: "photo" }).svg).toBeNull();
        expect(glyphFor("speed", "fast", { speed: "paper" }).svg).toBeTruthy();
    });
    test("levelsFromSettings and hiddenFromSettings", () => {
        let s = getDefaultPaperSettings();
        s = setSetting(s, "level.color", "paper-color");
        s = setSetting(s, "hidden.speed", true);
        expect(levelsFromSettings(s)).toMatchObject({ color: "paper-color", direction: "paper", sensorIdentity: "paper", controls: "paper" });
        const hidden = hiddenFromSettings(s);
        expect(hidden.speed).toBe(true);
        expect(trayTiles("paper", hidden).some((t) => t.cardType === "speed")).toBe(false);
    });
});

describe("persistence", () => {
    const Probe = ({ out }) => {
        const [s, set] = usePaperSettings();
        out.s = s;
        out.set = set;
        return null;
    };

    test("saves under paperSettings, reloads, leaves customizationSettings alone", () => {
        localStorage.setItem("customizationSettings", '{"theme":"retro"}');
        const out = {};
        const { unmount } = render(<Probe out={out} />);
        act(() => out.set(setSetting(out.s, "hidden.speed", true)));
        expect(JSON.parse(localStorage.getItem(PAPER_STORAGE_KEY))["hidden.speed"]).toBe(true);
        unmount();
        expect(loadPaperSettings()["hidden.speed"]).toBe(true);
        expect(localStorage.getItem("customizationSettings")).toBe('{"theme":"retro"}');
    });

    test("bad JSON falls back to defaults", () => {
        localStorage.setItem(PAPER_STORAGE_KEY, "{nope");
        expect(loadPaperSettings()).toEqual(getDefaultPaperSettings());
    });

    test("contrast high toggles body.high-contrast and restores on unmount", () => {
        const out = {};
        const { unmount } = render(<Probe out={out} />);
        act(() => out.set(setSetting(out.s, "contrast", "high")));
        expect(document.body.classList.contains("high-contrast")).toBe(true);
        act(() => out.set(setSetting(out.s, "contrast", "standard")));
        expect(document.body.classList.contains("high-contrast")).toBe(false);
        act(() => out.set(setSetting(out.s, "contrast", "high")));
        unmount();
        expect(document.body.classList.contains("high-contrast")).toBe(false);
    });
});
