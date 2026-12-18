/**
 * @file useSlotHistory.js
 * @description Undo/redo history for the program's steps (#39). Keeps copies
 * of slotData from before each change, up to a limit.
 */

import { useCallback, useRef, useState } from "react";

/** Number of changes students can undo */
export const UNDO_LIMIT = 5;

/**
 * Pure history operations, kept apart from React so they are easy to test.
 * A history is { past: [], future: [] }, oldest first.
 */
export const historyOps = {
    record: (history, snapshot, limit = UNDO_LIMIT) => ({
        past: [...history.past, snapshot].slice(-limit),
        future: [],
    }),
    undo: (history, current) => {
        if (history.past.length === 0) return { history, value: null };
        const value = history.past[history.past.length - 1];
        return {
            value,
            history: {
                past: history.past.slice(0, -1),
                future: [current, ...history.future],
            },
        };
    },
    redo: (history, current) => {
        if (history.future.length === 0) return { history, value: null };
        const [value, ...rest] = history.future;
        return {
            value,
            history: { past: [...history.past, current], future: rest },
        };
    },
};

const EMPTY_HISTORY = { past: [], future: [] };

/**
 * Hook for undo/redo of slotData
 *
 * @param {number} limit - Most changes kept
 * @returns {Object} record, undo, redo, clear, canUndo, canRedo
 */
export const useSlotHistory = (limit = UNDO_LIMIT) => {
    // A ref holds the history so callbacks registered once (event listeners)
    // always see the latest; state mirrors it to re-render the buttons.
    const historyRef = useRef(EMPTY_HISTORY);
    const [history, setHistory] = useState(EMPTY_HISTORY);

    const update = useCallback((next) => {
        historyRef.current = next;
        setHistory(next);
    }, []);

    /** Save a copy of slotData from before a change */
    const record = useCallback(
        (snapshot) => update(historyOps.record(historyRef.current, snapshot, limit)),
        [limit, update],
    );

    /** Step back; returns the slotData to restore, or null */
    const undo = useCallback(
        (current) => {
            const { history: next, value } = historyOps.undo(historyRef.current, current);
            update(next);
            return value;
        },
        [update],
    );

    /** Step forward; returns the slotData to restore, or null */
    const redo = useCallback(
        (current) => {
            const { history: next, value } = historyOps.redo(historyRef.current, current);
            update(next);
            return value;
        },
        [update],
    );

    const clear = useCallback(() => update(EMPTY_HISTORY), [update]);

    return {
        record,
        undo,
        redo,
        clear,
        canUndo: history.past.length > 0,
        canRedo: history.future.length > 0,
    };
};

export default useSlotHistory;
