/**
 * @file TimerStepper.jsx
 * @description Timer stepper popover (handoff 5.10 / 6.13): "−", the value,
 * "+". Rendered inside the Board canvas (board units), anchored to a step.
 * No keyboard text input; closes on Escape, a tap outside, or 3 s idle.
 */

import React, { useEffect, useRef } from "react";
import { TIMER_MIN, TIMER_MAX } from "../model";
import { G, slotRects, TOP_BAR_H } from "../board/layout";
import styles from "./TimerStepper.module.css";

export const POPOVER = { w: 312, h: 114, pointer: 14, gap: 6 };
export const AUTO_CLOSE_MS = 3000;

/** @returns {{x:number,y:number,below:boolean,pointerX:number}} Popover position in board units */
export const stepperPosition = (index) => {
    const r = slotRects()[index];
    const anchorX = r.x + G.WIDE_W - G.VALUE_INSET - G.SQ_W / 2; // timer value square centre
    const aboveY = r.y - POPOVER.pointer - POPOVER.gap - POPOVER.h;
    const below = aboveY < TOP_BAR_H + 8;
    const y = below ? r.y + r.h + POPOVER.pointer + POPOVER.gap : aboveY;
    const x = r.x;
    return { x, y, below, pointerX: anchorX - x };
};

/**
 * @param {Object} props
 * @param {number} props.index - Step index the stepper is anchored to
 * @param {number} props.value - Seconds
 * @param {Function} props.onChange - (seconds) => void
 * @param {Function} props.onClose - () => void
 * @param {number} [props.autoCloseMs=AUTO_CLOSE_MS] - 0 disables the idle close
 */
const TimerStepper = ({ index, value, onChange, onClose, autoCloseMs = AUTO_CLOSE_MS }) => {
    const ref = useRef(null);
    const minusRef = useRef(null);
    const plusRef = useRef(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;

    // Focus moves in on open; back to the step on close
    useEffect(() => {
        const first = value > TIMER_MIN ? minusRef.current : plusRef.current;
        if (first) first.focus();
        return () => {
            const slot = document.querySelector(`[data-step-index="${index}"]`);
            if (slot) {
                if (!slot.hasAttribute("tabindex")) slot.setAttribute("tabindex", "-1");
                slot.focus();
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [index]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") closeRef.current();
        };
        const onDown = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                // A tap outside only closes: don't let it start a drag on the board
                e.stopPropagation();
                closeRef.current();
            }
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onDown, true);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onDown, true);
        };
    }, []);

    // Idle close, restarted by every value change
    useEffect(() => {
        if (!autoCloseMs) return undefined;
        const t = setTimeout(() => closeRef.current(), autoCloseMs);
        return () => clearTimeout(t);
    }, [value, autoCloseMs]);

    const set = (v) => onChange(Math.min(TIMER_MAX, Math.max(TIMER_MIN, v)));
    const atMin = value <= TIMER_MIN;
    const atMax = value >= TIMER_MAX;
    const pos = stepperPosition(index);

    return (
        <div
            ref={ref}
            className={`${styles.popover} ${pos.below ? styles.below : styles.above}`}
            style={{ left: pos.x, top: pos.y, width: POPOVER.w, height: POPOVER.h, "--pointer-x": `${pos.pointerX}px` }}
            role="dialog"
            aria-label="Wait seconds"
            data-testid="timer-stepper"
            onPointerDown={(e) => e.stopPropagation()}
        >
            <button
                ref={minusRef}
                type="button"
                className={styles.round}
                aria-label="Less"
                aria-disabled={atMin || undefined}
                onClick={() => !atMin && set(value - 1)}
            >
                −
            </button>
            <span className={styles.value} aria-live="polite" data-testid="timer-stepper-value">
                {value}
            </span>
            <button
                ref={plusRef}
                type="button"
                className={styles.round}
                aria-label="More"
                aria-disabled={atMax || undefined}
                onClick={() => !atMax && set(value + 1)}
            >
                +
            </button>
        </div>
    );
};

export default TimerStepper;
