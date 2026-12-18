/* eslint-disable testing-library/no-node-access, testing-library/no-container */
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import PaperApp from "../PaperApp";
import TimerStepper from "./TimerStepper";
import { emptySteps, TIMER_MIN, TIMER_MAX } from "../model";

// Stub Board: a tap button per step, plus the children layer and the locked flag
jest.mock("../board/Board", () => (props) => (
    <div data-testid="board" data-locked={String(!!props.locked)}>
        {props.steps.map((s, i) => (
            <button key={i} data-step-index={i} onClick={() => props.onTapStep(i)}>
                tap {i}
            </button>
        ))}
        {props.children}
    </div>
));

const withSteps = (list) => {
    const s = emptySteps();
    list.forEach((step, i) => (s[i] = step));
    return s;
};

describe("TimerStepper in PaperApp", () => {
    test("tapping a time step opens the stepper and locks the board", () => {
        const steps = withSteps([{ kind: "motor" }, { kind: "time", seconds: 3 }]);
        render(<PaperApp steps={steps} onChange={() => {}} />);
        fireEvent.click(screen.getByText("tap 0"));
        expect(screen.queryByRole("dialog")).toBeNull();
        fireEvent.click(screen.getByText("tap 1"));
        expect(screen.getByRole("dialog", { name: "Wait seconds" })).toBeInTheDocument();
        expect(screen.getByTestId("board").dataset.locked).toBe("true");
        expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
    });

    test("+ updates the step's seconds via onChange", () => {
        const steps = withSteps([{ kind: "time", seconds: 3 }]);
        const onChange = jest.fn();
        render(<PaperApp steps={steps} onChange={onChange} />);
        fireEvent.click(screen.getByText("tap 0"));
        fireEvent.click(screen.getByRole("button", { name: "More" }));
        expect(onChange.mock.calls[0][0][0]).toEqual({ kind: "time", seconds: 4 });
    });

    test("Escape closes and focus returns to the step", () => {
        const steps = withSteps([{ kind: "time", seconds: 3 }]);
        render(<PaperApp steps={steps} onChange={() => {}} />);
        fireEvent.click(screen.getByText("tap 0"));
        fireEvent.keyDown(document, { key: "Escape" });
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(document.activeElement).toBe(screen.getByText("tap 0"));
        expect(screen.getByTestId("board").dataset.locked).toBe("false");
    });

    test("a tap outside closes", () => {
        render(<PaperApp steps={withSteps([{ kind: "time", seconds: 3 }])} onChange={() => {}} />);
        fireEvent.click(screen.getByText("tap 0"));
        fireEvent.pointerDown(document.body);
        expect(screen.queryByRole("dialog")).toBeNull();
    });
});

describe("TimerStepper clamps", () => {
    test("at 1, minus is disabled and does nothing", () => {
        const onChange = jest.fn();
        render(<TimerStepper index={0} value={TIMER_MIN} onChange={onChange} onClose={() => {}} autoCloseMs={0} />);
        const minus = screen.getByRole("button", { name: "Less" });
        expect(minus).toHaveAttribute("aria-disabled", "true");
        fireEvent.click(minus);
        expect(onChange).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "More" }));
        expect(onChange).toHaveBeenCalledWith(2);
    });

    test("at 99, plus is disabled and does nothing", () => {
        const onChange = jest.fn();
        render(<TimerStepper index={0} value={TIMER_MAX} onChange={onChange} onClose={() => {}} autoCloseMs={0} />);
        const plus = screen.getByRole("button", { name: "More" });
        expect(plus).toHaveAttribute("aria-disabled", "true");
        fireEvent.click(plus);
        expect(onChange).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "Less" }));
        expect(onChange).toHaveBeenCalledWith(98);
    });

    test("closes after 3 s idle", () => {
        jest.useFakeTimers();
        const onClose = jest.fn();
        render(<TimerStepper index={0} value={3} onChange={() => {}} onClose={onClose} />);
        act(() => jest.advanceTimersByTime(3000));
        expect(onClose).toHaveBeenCalled();
        jest.useRealTimers();
    });
});
