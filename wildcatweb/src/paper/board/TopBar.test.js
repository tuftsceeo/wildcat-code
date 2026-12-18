import React from "react";
import { render, screen } from "@testing-library/react";
import TopBar from "./TopBar";

test("undoMode off hides Undo", () => {
    render(<TopBar undoMode="off" />);
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Redo" })).toBeNull();
});

test("undoMode undo shows Undo only; redo adds Redo after it", () => {
    const { rerender } = render(<TopBar undoMode="undo" />);
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Redo" })).toBeNull();
    rerender(<TopBar undoMode="redo" onRedo={() => {}} canRedo />);
    const buttons = screen.getAllByRole("button");
    expect(buttons[0]).toHaveAccessibleName("Undo");
    expect(buttons[1]).toHaveAccessibleName("Redo");
    expect(buttons[1]).toBeEnabled();
});
