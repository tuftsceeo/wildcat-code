/**
 * @file PaperUndo.test.js
 * @description Undo in paper mode (handoff 6.11): PaperApp records steps
 * before each change via useSlotHistory; a stepper session is one entry.
 */
import React from "react";
import { render, act } from "@testing-library/react";
import PaperApp from "../PaperApp";

let mockBoard;
let mockRunning = false;
jest.mock("../board/Board", () => (props) => {
    mockBoard = props;
    return <div>{props.children}</div>;
});
jest.mock("../stepper/TimerStepper", () => (props) => {
    global.stepper = props;
    return null;
});
jest.mock("../../features/bluetooth/context/BLEContext", () => ({
    BLEProvider: ({ children }) => children,
    useBLE: () => ({ isConnected: false }),
}));
jest.mock("../../features/bluetooth/components/BluetoothUI", () => () => null);
jest.mock("../run/usePaperRun", () => () => ({
    run: jest.fn(), stop: jest.fn(), isRunning: mockRunning,
    activeStepIndex: null, completedStepIndexes: [],
}));

const motor = { kind: "motor", direction: "forward", speed: null };
const time = { kind: "time", seconds: 3 };
const place = (i, step) => act(() => {
    const next = mockBoard.steps.slice();
    next[i] = step;
    mockBoard.onStepsChange(next);
});

beforeEach(() => {
    mockRunning = false;
    localStorage.clear();
});

test("place two steps, undo twice", () => {
    render(<PaperApp />);
    expect(mockBoard.canUndo).toBe(false);
    place(0, motor);
    place(1, time);
    expect(mockBoard.canUndo).toBe(true);
    act(() => mockBoard.onUndo());
    expect(mockBoard.steps[1]).toBe(null);
    expect(mockBoard.steps[0]).toEqual(motor);
    act(() => mockBoard.onUndo());
    expect(mockBoard.steps.every((s) => s === null)).toBe(true);
    expect(mockBoard.canUndo).toBe(false);
});

test("keeps at most five undo entries", () => {
    render(<PaperApp />);
    for (let i = 0; i < 6; i++) place(i, motor);
    for (let i = 0; i < 5; i++) act(() => mockBoard.onUndo());
    expect(mockBoard.canUndo).toBe(false);
    expect(mockBoard.steps[0]).toEqual(motor);
    expect(mockBoard.steps[1]).toBe(null);
});

test("a stepper session is one undo entry; undo off while open", () => {
    render(<PaperApp />);
    place(0, time);
    act(() => mockBoard.onTapStep(0));
    expect(mockBoard.onUndo).toBeUndefined();
    act(() => global.stepper.onChange(4));
    act(() => global.stepper.onChange(5));
    act(() => global.stepper.onClose());
    expect(mockBoard.steps[0].seconds).toBe(5);
    act(() => mockBoard.onUndo());
    expect(mockBoard.steps[0].seconds).toBe(3);
    act(() => mockBoard.onUndo());
    expect(mockBoard.steps[0]).toBe(null);
});

test("undo disabled while mockRunning", () => {
    mockRunning = true;
    render(<PaperApp />);
    expect(mockBoard.onUndo).toBeUndefined();
});
