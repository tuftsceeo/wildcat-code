import { historyOps } from "./useSlotHistory";

const empty = { past: [], future: [] };

test("keeps only the last 5 changes", () => {
    let history = empty;
    for (let i = 0; i < 7; i++) history = historyOps.record(history, i);
    expect(history.past).toEqual([2, 3, 4, 5, 6]);
});

test("undo returns the previous program and redo returns it again", () => {
    let history = historyOps.record(empty, "v1");
    history = historyOps.record(history, "v2");

    const undone = historyOps.undo(history, "v3");
    expect(undone.value).toBe("v2");

    const redone = historyOps.redo(undone.history, "v2");
    expect(redone.value).toBe("v3");
    expect(redone.history.past).toEqual(["v1", "v2"]);
});

test("a new change clears redo", () => {
    let history = historyOps.record(empty, "v1");
    history = historyOps.undo(history, "v2").history;
    expect(history.future).toEqual(["v2"]);
    history = historyOps.record(history, "v1");
    expect(history.future).toEqual([]);
});

test("undo with nothing recorded returns null", () => {
    expect(historyOps.undo(empty, "v1").value).toBe(null);
    expect(historyOps.redo(empty, "v1").value).toBe(null);
});
