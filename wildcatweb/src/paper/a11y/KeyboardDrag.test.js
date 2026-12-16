/**
 * @file KeyboardDrag.test.js
 * @description Keyboard pick-up/move/drop and live announcements (handoff 10).
 */
import React, { useState } from "react";
import { render, screen, act } from "@testing-library/react";
import userEventBase from "@testing-library/user-event";
import Board from "../board/Board";
import { emptySteps } from "../model";

// user-event 13 here resolves its own @testing-library/dom, so wrap in act
// eslint-disable-next-line testing-library/no-unnecessary-act
const userEvent = { keyboard: (k) => act(() => { userEventBase.keyboard(k); }) };

let latest;
let onTapStep;
const Harness = ({ initial }) => {
    const [steps, setSteps] = useState(initial || emptySteps());
    latest = steps;
    return <Board steps={steps} onStepsChange={setSteps} onTapStep={onTapStep} />;
};

const status = () => screen.getByTestId("paper-drag-status").textContent;
const flush = () => act(() => new Promise((r) => setTimeout(r, 20)));

beforeEach(() => {
    onTapStep = jest.fn();
});

test("tray tiles and steps have accessible names", () => {
    const initial = emptySteps();
    initial[1] = { kind: "motor", direction: "forward", speed: "fast" };
    render(<Harness initial={initial} />);
    expect(screen.getByRole("button", { name: "Forward card" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Step 2: Forward, Fast" })).toBeTruthy();
});

test("Enter picks up Forward, arrow moves, Enter places it; Fast goes on top", async () => {
    render(<Harness />);
    const forward = screen.getByRole("button", { name: "Forward card" });
    forward.focus();
    userEvent.keyboard("{Enter}");
    expect(status()).toMatch(/^Forward picked up\. Step 1/);
    userEvent.keyboard("{ArrowDown}");
    expect(status()).toBe("Step 2");
    userEvent.keyboard("{ArrowUp}");
    userEvent.keyboard("{Enter}");
    expect(latest[0]).toEqual({ kind: "motor", direction: "forward", speed: null });
    expect(status()).toBe("Forward placed in step 1");
    await flush();
    // eslint-disable-next-line testing-library/no-node-access
    expect(document.activeElement.getAttribute("data-step-index")).toBe("0");

    // Speed only fits on motor steps: step 1 is the only target
    screen.getByRole("button", { name: "Fast card" }).focus();
    userEvent.keyboard(" ");
    expect(status()).toMatch(/^Fast picked up\. Step 1/);
    userEvent.keyboard("3");
    expect(status()).toBe("Fast does not fit in step 3");
    userEvent.keyboard(" ");
    expect(latest[0].speed).toBe("fast");
    expect(status()).toBe("Fast placed in step 1");
});

test("Escape cancels, Delete removes, Enter on a timer step opens the stepper", () => {
    const initial = emptySteps();
    initial[0] = { kind: "motor", direction: "forward", speed: null };
    initial[2] = { kind: "time", seconds: 3 };
    render(<Harness initial={initial} />);
    screen.getByRole("button", { name: "Slow card" }).focus();
    userEvent.keyboard("{Enter}");
    userEvent.keyboard("{Escape}");
    expect(status()).toBe("Cancelled");
    expect(latest[0].speed).toBe(null);

    screen.getByRole("group", { name: "Step 3: Wait 3 seconds" }).focus();
    userEvent.keyboard("{Enter}");
    expect(onTapStep).toHaveBeenCalledWith(2);

    screen.getByRole("group", { name: "Step 1: Forward" }).focus();
    userEvent.keyboard("{Delete}");
    expect(latest[0]).toBe(null);
    expect(status()).toBe("Step 1 removed");
});

test("a placed step moves with the keyboard", () => {
    const initial = emptySteps();
    initial[0] = { kind: "time", seconds: 3 };
    render(<Harness initial={initial} />);
    screen.getByRole("group", { name: "Step 1: Wait 3 seconds" }).focus();
    userEvent.keyboard(" ");
    userEvent.keyboard("4");
    userEvent.keyboard(" ");
    expect(latest[3]).toEqual({ kind: "time", seconds: 3 });
    expect(latest[0]).toBe(null);
    expect(status()).toBe("Step 1 moved to step 4");
});
