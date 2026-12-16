// Pointer Events drag for paper mode (handoff 6.2). Works for mouse, touch and pen.
import { useCallback, useEffect, useRef, useState } from "react";
import { clientToBoard, isTap, nearestSlot, tileCentre } from "./geometry";
import { acceptsDrop, applyDrop } from "./applyDrop";
import { slotRects } from "../board/layout";
import { labelFor } from "../board/Tile";

/** Spoken name of a drag source, e.g. "Forward" or "Step 2" */
const nameOf = (source) => (source.from === "slot" ? `Step ${source.index + 1}` : labelFor(source.value));
/** Announcement for an accepted drop (handoff 10) */
export const dropMessage = (source, target) =>
    target === null || target === undefined
        ? `${nameOf(source)} removed`
        : source.from === "slot"
          ? `${nameOf(source)} moved to step ${target + 1}`
          : `${nameOf(source)} placed in step ${target + 1}`;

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
 * Keyboard (handoff 10): Space/Enter on a focused tray tile or filled step picks it
 * up, arrow keys (or number keys) move between valid targets, Space/Enter drops, Esc cancels.
 * Enter on a timer step opens the stepper instead; Delete removes a focused step.
 *
 * @returns {{drag: Object|null, onPointerDown: Function, onKeyDown: Function,
 *   pressed: Object|null, refused: Object|null, removed: Object|null, message: string}}
 *   drag = {source, rect, target, keyboard?}; pressed = {index, n, cardType} after an accepted drop;
 *   removed = {step, rect, n} while a step dropped off the board fades (6.6, not in Still);
 *   refused = {source, rect, home} while the "no" shake plays (not in Still)
 */
export default function usePointerDrag({ canvasRef, steps, onStepsChange, onTapStep, locked }) {
    const [drag, setDrag] = useState(null);
    const live = useRef(null);
    const props = useRef({});
    props.current = { steps, onStepsChange, onTapStep, locked };
    const [pressed, setPressed] = useState(null);
    const [refused, setRefused] = useState(null);
    const [message, setMessage] = useState("");
    const refuseTimer = useRef(null);
    const [removed, setRemoved] = useState(null);
    const removeTimer = useRef(null);

    const isStill = () => {
        const canvas = canvasRef && canvasRef.current;
        return !!(canvas && canvas.closest && canvas.closest(".motion-still"));
    };
    const commit = (next, index, source) => {
        const p = props.current;
        if (!next || !p.onStepsChange) return;
        p.onStepsChange(next);
        const cardType = source && source.from === "tray" ? source.cardType : null;
        if (index !== null && index !== undefined) setPressed((old) => ({ index, n: old ? old.n + 1 : 1, cardType }));
    };
    // Removing a step (handoff 6.6): the tile shrinks and fades where it was dropped
    const fadeOut = (step, rect) => {
        clearTimeout(removeTimer.current);
        if (isStill() || !step) return setRemoved(null);
        setRemoved((old) => ({ step, rect, n: old ? old.n + 1 : 1 }));
        removeTimer.current = setTimeout(() => setRemoved(null), 200);
    };
    const refuse = (source, rect, origin) => {
        clearTimeout(refuseTimer.current);
        if (isStill()) return setRefused(null);
        setRefused({ source, rect, home: { x: origin.x - rect.x, y: origin.y - rect.y } });
        refuseTimer.current = setTimeout(() => setRefused(null), 700);
    };
    useEffect(() => () => {
        clearTimeout(refuseTimer.current);
        clearTimeout(removeTimer.current);
    }, []);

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
            if (live.current && live.current.keyboard) end();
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
                const { rect, near } = place(ev);
                end();
                const p = props.current;
                if (!started) {
                    if (source.from === "slot" && p.onTapStep) p.onTapStep(source.index);
                    return;
                }
                const next = applyDrop(p.steps, source, near);
                if (next && near === null && source.from === "slot") fadeOut(p.steps[source.index], rect);
                if (next) {
                    commit(next, near, source);
                    setMessage(dropMessage(source, near));
                } else if (source.from === "tray" || near !== null) {
                    refuse(source, rect, origin);
                    setMessage(near === null ? `${nameOf(source)} not placed` : `${nameOf(source)} does not fit in step ${near + 1}`);
                }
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

    // Keyboard drag: targets are the slots that accept the source
    const targetsFor = (source) =>
        props.current.steps
            .map((_, i) => i)
            .filter((i) => !(source.from === "slot" && i === source.index) && acceptsDrop(props.current.steps, source, i));
    const kbRect = (d, index) => {
        const t = slotRects()[index];
        return { x: t.x + 14, y: t.y - 14, w: d.size.w, h: d.size.h };
    };
    const focusSlot = (index) => {
        const canvas = canvasRef && canvasRef.current;
        const raf = window.requestAnimationFrame || ((f) => setTimeout(f, 0));
        raf(() => {
            const el = canvas && canvas.querySelector(`[data-step-index="${index}"]`);
            if (el) el.focus();
        });
    };

    const onKeyDown = useCallback(
        (e) => {
            const key = e.key;
            const isPick = key === "Enter" || key === " " || key === "Spacebar";
            const d = live.current;
            if (d && d.keyboard) {
                const n = d.targets.length;
                if (key === "Escape") {
                    e.preventDefault();
                    end();
                    setMessage("Cancelled");
                } else if (/^Arrow/.test(key) || /^[1-9]$/.test(key)) {
                    e.preventDefault();
                    if (/^[1-9]$/.test(key)) {
                        const at = d.targets.indexOf(Number(key) - 1);
                        if (at < 0) {
                            setMessage(`${nameOf(d.source)} does not fit in step ${key}`);
                            return;
                        }
                        d.at = at;
                    } else {
                        const dir = key === "ArrowUp" || key === "ArrowLeft" ? -1 : 1;
                        d.at = (d.at + dir + n) % n;
                    }
                    const target = d.targets[d.at];
                    setDrag({ source: d.source, rect: kbRect(d, target), target, keyboard: true });
                    setMessage(`Step ${target + 1}`);
                } else if (isPick) {
                    e.preventDefault();
                    const target = d.targets[d.at];
                    end();
                    commit(applyDrop(props.current.steps, d.source, target), target, d.source);
                    setMessage(dropMessage(d.source, target));
                    focusSlot(target);
                } else if (key === "Tab") {
                    end();
                }
                return;
            }
            if (d) return;
            const el = e.target;
            if (!el || !el.dataset || !el.dataset.drag) return;
            const p = props.current;
            let source;
            if (el.dataset.drag === "slot") {
                const index = Number(el.dataset.stepIndex);
                const step = p.steps[index];
                if (!step || p.locked) return;
                if (key === "Delete" || key === "Backspace") {
                    e.preventDefault();
                    commit(applyDrop(p.steps, { from: "slot", index }, null), null);
                    setMessage(dropMessage({ from: "slot", index }, null));
                    return;
                }
                if (key === "Enter" && step.kind === "time" && p.onTapStep) {
                    e.preventDefault();
                    p.onTapStep(index);
                    return;
                }
                source = { from: "slot", index };
            } else {
                source = { from: "tray", cardType: el.dataset.cardType, value: el.dataset.value };
            }
            if (!isPick) return;
            e.preventDefault();
            const targets = targetsFor(source);
            if (!targets.length) {
                setMessage(`${nameOf(source)} does not fit in any step`);
                return;
            }
            const next = {
                keyboard: true,
                el,
                source,
                targets,
                at: 0,
                size: { w: parseFloat(el.style.width), h: parseFloat(el.style.height) },
            };
            next.onKey = () => {};
            live.current = next;
            setDrag({ source, rect: kbRect(next, targets[0]), target: targets[0], keyboard: true });
            setMessage(`${nameOf(source)} picked up. Step ${targets[0] + 1}. Arrow keys to move, Enter to drop, Escape to cancel.`);
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [canvasRef, end],
    );

    return { drag, onPointerDown, onKeyDown, pressed, refused, removed, message };
}
