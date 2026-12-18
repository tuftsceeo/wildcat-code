/**
 * @file RunAnnouncements.test.js
 * @description Run progress in the polite live region (handoff 10).
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import PaperApp from "../PaperApp";

let mockBoard;
let mockRun = { isRunning: false, completedStepIndexes: [] };
const mockStop = jest.fn();
jest.mock("../board/Board", () => (props) => {
    mockBoard = props;
    return null;
});
jest.mock("../../features/bluetooth/context/BLEContext", () => ({
    BLEProvider: ({ children }) => children,
    useBLE: () => ({ isConnected: false }),
}));
jest.mock("../../features/bluetooth/components/BluetoothUI", () => () => null);
jest.mock("../run/usePaperRun", () => () => ({
    run: jest.fn(), stop: mockStop, activeStepIndex: null, ...mockRun,
}));

const text = () => screen.getByTestId("paper-run-status").textContent;

test("announces each step done, then Program finished", () => {
    const { rerender } = render(<PaperApp />);
    mockRun = { isRunning: true, completedStepIndexes: [] };
    rerender(<PaperApp />);
    mockRun = { isRunning: true, completedStepIndexes: [0, 1] };
    rerender(<PaperApp />);
    expect(text()).toBe("Step 2 done");
    mockRun = { isRunning: false, completedStepIndexes: [0, 1] };
    rerender(<PaperApp />);
    expect(text()).toBe("Program finished");
});

test("announces Stopped after Stop", () => {
    mockRun = { isRunning: true, completedStepIndexes: [] };
    const { rerender } = render(<PaperApp />);
    mockBoard.onStop();
    expect(mockStop).toHaveBeenCalled();
    mockRun = { isRunning: false, completedStepIndexes: [] };
    rerender(<PaperApp />);
    expect(text()).toBe("Stopped");
});
