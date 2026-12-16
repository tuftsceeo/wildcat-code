/* eslint-disable testing-library/no-node-access, testing-library/no-container */
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { CustomizationProvider, useCustomization } from "../../context/CustomizationContext";
import CustomizationPage from "../../features/settings/components/CustomizationPage";
import PaperCardSettings from "./PaperCardSettings";
import { prefersReducedMotion } from "./paperSettings";

let ctx;
const Probe = () => { ctx = useCustomization(); return null; };
const renderCards = () => render(
    <CustomizationProvider>
        <Probe />
        <PaperCardSettings />
    </CustomizationProvider>,
);

beforeEach(() => localStorage.clear());
beforeAll(() => {
    global.ResizeObserver = global.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
});

test("unavailable levels are aria-disabled and not selectable", () => {
    renderCards();
    const photo = screen.getAllByRole("radio", { name: "Photo" })[0];
    expect(photo).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(photo);
    expect(ctx.paperOptions.levels.direction).toBe("paper");
    fireEvent.click(screen.getAllByRole("radio", { name: "Paper+Color" })[0]);
    expect(ctx.paperOptions.levels.direction).toBe("paper-color");
    fireEvent.click(screen.getByRole("checkbox", { name: "Hide Direction" }));
    expect(ctx.paperOptions.hidden.direction).toBe(true);
    expect(JSON.parse(localStorage.getItem("customizationSettings")).paperOptions.hidden.direction).toBe(true);
});

test("each level row shows a preview; no sensor identity, motion or contrast rows", () => {
    const { container } = renderCards();
    ["direction", "speed", "color", "button", "time", "controls"].forEach((k) =>
        expect(container.querySelector(`[data-preview="${k}"]`)).not.toBeNull(),
    );
    expect(container.querySelector('[data-preview="time"]').textContent).toBe("3");
    expect(container.querySelector('[data-preview="sensorIdentity"]')).toBeNull();
    expect(screen.queryByRole("radiogroup", { name: "Contrast" })).toBeNull();
    expect(screen.queryByRole("radiogroup", { name: "Motion" })).toBeNull();
    expect(screen.queryByText(/Simplify/)).toBeNull();
});

test("Component icons toggle defaults off and saves", () => {
    renderCards();
    const sw = screen.getByRole("switch", { name: "Component icons" });
    expect(sw.checked).toBe(false);
    fireEvent.click(sw);
    expect(ctx.paperOptions.componentIcons).toBe(true);
    act(() => ctx.resetSettings());
    expect(ctx.paperOptions.componentIcons).toBe(false);
});

test("the Cards tab is only in the paper layout", () => {
    const { unmount } = render(<CustomizationProvider><CustomizationPage close={() => {}} /></CustomizationProvider>);
    expect(screen.queryByRole("tab", { name: /Cards/ })).toBeNull();
    expect(screen.getByRole("tab", { name: /More/ })).toBeInTheDocument();
    unmount();
    render(<CustomizationProvider><CustomizationPage layout="paper" close={() => {}} /></CustomizationProvider>);
    expect(screen.getByRole("tab", { name: /Cards/ })).toBeInTheDocument();
});

test("themeOverride sets body data-theme", () => {
    render(<CustomizationProvider themeOverride="paper"><Probe /></CustomizationProvider>);
    expect(document.body.dataset.theme).toBe("paper");
});

test("prefersReducedMotion reads the media query", () => {
    const orig = window.matchMedia;
    window.matchMedia = () => ({ matches: true });
    expect(prefersReducedMotion()).toBe(true);
    window.matchMedia = orig;
});
