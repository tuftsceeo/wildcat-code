/* eslint-disable testing-library/no-node-access, testing-library/no-container */
import React from "react";
import { render } from "@testing-library/react";
import StepSlot from "./StepSlot";

const motor = { kind: "motor", direction: "forward", speed: "slow" };
const button = { kind: "button", button: "press" };

test("option A: a playing step gets the outline, the filled number and the PLAYING tag", () => {
    const { container } = render(<StepSlot index={0} step={motor} level="paper" running />);
    const outline = container.querySelector(".runOutline");
    expect(outline).not.toBeNull();
    expect(outline.getAttribute("data-phase")).toBe("playing");
    expect(container.querySelector(".numberBadge").textContent).toBe("1");
    expect(container.querySelector(".runTag").textContent).toBe("PLAYING");
    const slot = container.querySelector('[role="group"]');
    expect(slot.getAttribute("aria-current")).toBe("step");
    expect(slot.getAttribute("aria-label")).toMatch(/, playing$/);
});

test("option A: a sensor step that runs waits for the child", () => {
    const { container } = render(<StepSlot index={3} step={button} level="paper" running />);
    expect(container.querySelector(".runOutline").getAttribute("data-phase")).toBe("waiting");
    expect(container.querySelector(".runTag").textContent).toBe("YOUR TURN");
    expect(container.querySelector('[role="group"]').getAttribute("aria-label")).toMatch(/, your turn$/);
});

test("option A: a step that is not running shows no run sign", () => {
    const { container } = render(<StepSlot index={0} step={motor} level="paper" done />);
    expect(container.querySelector(".runOutline")).toBeNull();
    expect(container.querySelector(".runTag")).toBeNull();
    expect(container.querySelector(".numberBadge")).toBeNull();
    expect(container.querySelector('[role="group"]').getAttribute("aria-current")).toBeNull();
});
