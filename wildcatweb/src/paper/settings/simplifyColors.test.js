import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import PaperSettings from "./PaperSettings";
import { getDefaultPaperSettings, getSimplifyColors, setSetting, PINNED_SIMPLIFY_COLORS } from "./paperSettings";

test("defaults to the pinned simplify colors", () => {
    expect(getSimplifyColors(getDefaultPaperSettings())).toEqual(PINNED_SIMPLIFY_COLORS);
    expect(getSimplifyColors({})).toEqual(PINNED_SIMPLIFY_COLORS);
});

test("setSetting coerces simplify values to booleans", () => {
    const s = setSetting(getDefaultPaperSettings(), "simplify.pinkRed", 1);
    expect(getSimplifyColors(s)).toEqual({ blues: true, pinkRed: true, orangeYellow: true });
});

test("the three switches show and change the setting", () => {
    const onChange = jest.fn();
    render(<PaperSettings open settings={getDefaultPaperSettings()} onChange={onChange} onClose={() => {}} />);
    expect(screen.getByRole("switch", { name: "Simplify Blues" }).checked).toBe(true);
    expect(screen.getByRole("switch", { name: "Simplify Pink and Red" }).checked).toBe(false);
    expect(screen.getByRole("switch", { name: "Simplify Orange and Yellow" }).checked).toBe(true);
    fireEvent.click(screen.getByRole("switch", { name: "Simplify Blues" }));
    expect(getSimplifyColors(onChange.mock.calls[0][0]).blues).toBe(false);
});
