// Pointer Events drag for paper mode (handoff 6.2). Works for mouse, touch and pen.
import { useCallback, useEffect, useRef, useState } from "react";
import { clientToBoard, isTap, nearestSlot, tileCentre } from "./geometry";
import { acceptsDrop, applyDrop } from "./applyDrop";
import { slotRects } from "../board/layout";

/**
 * Drag sources are elements with data-drag="tray" (plus data-card-type, data-value)
 * or data-drag="slot" (plus data-step-index), positioned with left/top/width/height
 * in board units.
 *
 * @param {Object} opts
 * @param {React.Ref} opts.canvasRef - The scaled canvas element (carries data-scale)
 * @param {Array} opts.steps
 * @param {Function} [opts.onStepsChange] - (newSteps) => void
 * @param {Function} [opts.onTapStep] - (index) => void
 * @param {boolean} [opts.locked] - Disable dragging placed steps
 * @returns {{drag: Object|null, onPointerDown: Function}} drag = {source, rect, target}
 */
export default function usePointerDrag({ canvasRef, steps, onStepsChange, onTapStep, locked }) {
    const [drag, setDrag] = useState(null);
    const live = useRef(null);
    const props = useRef({});
    props.current = { steps, onStepsChange, onTapStep, locked };

    const end = useCallback(() => {
        const d = live.current;
        if (!d) return;
        live.current = null;
        window.removeEventListener("pointermove", d.onMove);
        window.removeEventListener("pointerup", d.onUp);
        window.removeEventListener("pointercancel", d.onCancel);
        window.removeEventListener("keydown", d.onKey);
        try {
            d.el.releasePointerCapture(d.pointerId);
        } catch (err) {
            // already released
        }
        setDrag(null);
    }, []);

    useEffect(() => end, [end]);

    const onPointerDown = useCallback(
        (e) => {
            if (live.current || (e.pointerType === "mouse" && e.button !== 0)) return;
            const el = e.target.closest && e.target.closest("[data-drag]");
            const canvas = canvasRef && canvasRef.current;
            if (!el || !canvas) return;
            const cur = props.current.steps;
            let source;
            if (el.dataset.drag === "slot") {
                const index = Number(el.dataset.stepIndex);
                if (!cur[index]) return;
                source = { from: "slot", index };
            } else {
                source = { from: "tray", cardType: el.dataset.cardType, value: el.dataset.value };
            }
            e.preventDefault();
            const origin = {
                x: parseFloat(el.style.left),
                y: parseFloat(el.style.top),
                w: parseFloat(el.style.width),
                h: parseFloat(el.style.height),
            };
            const toBoard = (ev) =>
                clientToBoard(ev.clientX, ev.clientY, canvas.getBoundingClientRect(), Number(canvas.dataset.scale) || 1);
            const p0 = toBoard(e);
            const sx = e.clientX;
            const sy = e.clientY;
            const place = (ev) => {
                const p = toBoard(ev);
                const rect = { ...origin, x: origin.x + p.x - p0.x, y: origin.y + p.y - p0.y };
                const near = nearestSlot(tileCentre(rect), slotRects());
                return { rect, near };
            };

            const d = { el, pointerId: e.pointerId, started: false };
            d.onMove = (ev) => {
                if (ev.pointerId !== d.pointerId) return;
                if (!d.started) {
                    if (isTap(ev.clientX - sx, ev.clientY - sy)) return;
                    if (source.from === "slot" && props.current.locked) return;
                    d.started = true;
                }
                const { rect, near } = place(ev);
                const target = near !== null && acceptsDrop(props.current.steps, source, near) ? near : null;
                setDrag({ source, rect, target });
            };
            d.onUp = (ev) => {
                if (ev.pointerId !== d.pointerId) return;
                const started = d.started;
                const { near } = place(ev);
                end();
                const p = props.current;
                if (!started) {
                    if (source.from === "slot" && p.onTapStep) p.onTapStep(source.index);
                    return;
                }
                const next = applyDrop(p.steps, source, near);
                if (next && p.onStepsChange) p.onStepsChange(next);
            };
            d.onCancel = (ev) => {
                if (ev.pointerId === d.pointerId) end();
            };
            d.onKey = (ev) => {
                if (ev.key === "Escape") end();
            };
            live.current = d;
            try {
                el.setPointerCapture(e.pointerId);
            } catch (err) {
                // synthetic events may not support capture
            }
            window.addEventListener("pointermove", d.onMove);
            window.addEventListener("pointerup", d.onUp);
            window.addEventListener("pointercancel", d.onCancel);
            window.addEventListener("keydown", d.onKey);
        },
        [canvasRef, end],
    );

    return { drag, onPointerDown };
}
