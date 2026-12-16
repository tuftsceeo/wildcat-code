/* eslint-disable testing-library/no-node-access, testing-library/no-container */
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { CustomizationProvider, useCustomization } from "../../context/CustomizationContext";
import {
    resolveLevel, getDefaultPaperSettings, PAPER_STORAGE_KEY, PAPER_INITIAL_SETTINGS,
    PINNED_SIMPLIFY_COLORS, setSetting,
} from "./paperSettings";
import PaperSettings from "./PaperSettings";

beforeEach(() => localStorage.clear());

test("resolveLevel falls back to placeholder", () => {
    expect(resolveLevel("paper")).toBe("paper");
    expect(resolveLevel("paper-color")).toBe("paper-color");
    ["photo", "aac", "app", "bogus", undefined].forEach((v) => expect(resolveLevel(v)).toBe("placeholder"));
});

test("defaults", () => {
    const d = getDefaultPaperSettings();
    expect(d["level.direction"]).toBe("paper");
    expect(d["hidden.time"]).toBe(false);
    expect(d["level.sensorIdentity"]).toBe("paper");
    expect(d["level.controls"]).toBe("paper");
    expect(d.motion).toBe("calm");
    expect(PAPER_INITIAL_SETTINGS.simplifyColors).toEqual({ blues: true, pinkRed: false, orangeYellow: true });
    expect(setSetting(d, "level.color", "photo")).toBe(d);
});

test("motion defaults to still with reduced motion", () => {
    const orig = window.matchMedia;
    window.matchMedia = () => ({ matches: true });
    expect(getDefaultPaperSettings().motion).toBe("still");
    window.matchMedia = orig;
});

test("storageKey paperSettings writes its own key only", () => {
    localStorage.setItem("customizationSettings", "UNTOUCHED");
    let ctx;
    const Probe = () => { ctx = useCustomization(); return null; };
    render(
        <CustomizationProvider storageKey={PAPER_STORAGE_KEY} initialSettings={PAPER_INITIAL_SETTINGS}>
            <Probe />
        </CustomizationProvider>,
    );
    act(() => ctx.setVolume(42));
    const saved = JSON.parse(localStorage.getItem("paperSettings"));
    expect(saved.volume).toBe(42);
    expect(saved.simplifyColors).toEqual(PINNED_SIMPLIFY_COLORS);
    expect(localStorage.getItem("customizationSettings")).toBe("UNTOUCHED");
});

test("unavailable levels are aria-disabled and not selectable", () => {
    const onChange = jest.fn();
    render(<PaperSettings open settings={getDefaultPaperSettings()} onChange={onChange} onClose={() => {}} />);
    const photo = screen.getAllByRole("radio", { name: "Photo" })[0];
    expect(photo).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(photo);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole("radio", { name: "Paper" })[0]);
    expect(onChange.mock.calls[0][0]["level.direction"]).toBe("paper");
    fireEvent.click(screen.getAllByRole("checkbox")[0]);
    expect(onChange.mock.calls[1][0]["hidden.direction"]).toBe(true);
});

test("each level row shows a preview at the chosen level", () => {
    const { container, rerender } = render(<PaperSettings open settings={getDefaultPaperSettings()} onClose={() => {}} />);
    ["direction", "speed", "color", "button", "time", "sensorIdentity", "controls"].forEach((k) =>
        expect(container.querySelector(`[data-preview="${k}"]`)).not.toBeNull(),
    );
    expect(container.querySelector('[data-preview="direction"] [data-value="forward"]')).not.toBeNull();
    expect(container.querySelector('[data-preview="time"]').textContent).toBe("3");
    expect(screen.getByText("Not shown at this level")).toBeInTheDocument();
    const next = setSetting(getDefaultPaperSettings(), "level.sensorIdentity", "paper-color");
    rerender(<PaperSettings open settings={next} onClose={() => {}} />);
    expect(screen.queryByText("Not shown at this level")).toBeNull();
    expect(container.querySelector('[data-preview="sensorIdentity"] svg')).not.toBeNull();
});

test("contrast row selects standard/high", () => {
    const onChange = jest.fn();
    const s = setSetting(getDefaultPaperSettings(), "contrast", "standard");
    render(<PaperSettings open settings={s} onChange={onChange} onClose={() => {}} />);
    const group = screen.getByRole("radiogroup", { name: "Contrast" });
    expect(group).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "High" }));
    expect(onChange.mock.calls[0][0].contrast).toBe("high");
});
