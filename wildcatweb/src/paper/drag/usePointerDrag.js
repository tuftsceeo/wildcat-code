// Pointer Events drag for paper mode (handoff 6.2). Works for mouse, touch and pen.
import { useCallback, useEffect, useRef, useState } from "react";
import { clientToBoard, isTap, nearestTarget, tileCentre } from "./geometry";
import { applyDrop, validTargets } from "./applyDrop";
import { targetRect } from "../board/layout";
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
 * or data-drag="slot" (plus data-step-index, and data-part="value" on a value card), positioned with left/top/width/height
 * in board units.
 *
 * @param {Object} opts
 * @param {React.Ref} opts.canvasRef - The scaled canvas element (carries data-scale)
 * @param {Array} opts.steps
 * @param {Function} [opts.onStepsChange] - (newSteps) => void
 * @param {Function} [opts.onTapStep] - (index) => void
 * @param {boolean} [opts.locked] - Disable dragging placed steps
 * @param {Object} [opts.dropOptions] - {componentIcons, hidden} for the drop rules
 * Keyboard (handoff 10): Space/Enter on a focused tray tile or filled step picks it
 * up, arrow keys (or number keys) move between valid targets, Space/Enter drops, Esc cancels.
 * Enter on a timer step opens the stepper instead; Delete removes a focused step.
 *
 * @returns {{drag: Object|null, onPointerDown: Function, onKeyDown: Function,
 *   pressed: Object|null, refused: Object|null, removed: Object|null, message: string}}
 *   drag = {source, rect, target, targetPart, targets, keyboard?} (target is a step index); pressed = {index, n, cardType, wasEmpty} after an accepted drop;
 *   removed = {step, rect, n} while a step dropped off the board fades (6.6, not in Still);
 *   refused = {source, rect, home} while the "no" shake plays (not in Still)
 */
export default function usePointerDrag({ canvasRef, steps, onStepsChange, onTapStep, locked, dropOptions }) {
    const [drag, setDrag] = useState(null);
    const live = useRef(null);
    const props = useRef({});
    props.current = { steps, onStepsChange, onTapStep, locked, dropOptions: dropOptions || {} };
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
        if (index !== null && index !== undefined) setPressed((old) => ({ index, n: old ? old.n + 1 : 1, cardType, wasEmpty: !p.steps[index] }));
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
                source = { from: "slot", index, part: el.dataset.part === "value" ? "value" : "card" };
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
            // A value card's box is relative to its step slot
            const slotEl = source.part === "value" && el.parentElement && el.parentElement.closest("[data-step-index]");
            if (slotEl) {
                origin.x += parseFloat(slotEl.style.left);
                origin.y += parseFloat(slotEl.style.top);
            }
            // Tray tiles follow the page scroll on a taller board
            const trayEl = source.from === "tray" && el.closest("[data-tray-dy]");
            if (trayEl) origin.y += Number(trayEl.dataset.trayDy) || 0;
            const toBoard = (ev) =>
                clientToBoard(ev.clientX, ev.clientY, canvas.getBoundingClientRect(), Number(canvas.dataset.scale) || 1);
            const p0 = toBoard(e);
            const sx = e.clientX;
            const sy = e.clientY;
            const targets = validTargets(cur, source, props.current.dropOptions);
            const place = (ev) => {
                const p = toBoard(ev);
                const rect = { ...origin, x: origin.x + p.x - p0.x, y: origin.y + p.y - p0.y };
                const near = nearestTarget(tileCentre(rect), targets.map(targetRect));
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
                setDrag({ source, rect, target: near ? near.index : null, targetPart: near ? near.part : null, targets });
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
                const next = applyDrop(p.steps, source, near, p.dropOptions);
                const at = near ? near.index : null;
                if (next && at === null && source.from === "slot" && source.part !== "value") fadeOut(p.steps[source.index], rect);
                if (next) {
                    commit(next, at === null && source.part === "value" ? source.index : at, source);
                    setMessage(dropMessage(source, at));
                } else if (source.from === "tray" || at !== null) {
                    refuse(source, rect, origin);
                    setMessage(at === null ? `${nameOf(source)} not placed` : `${nameOf(source)} does not fit in step ${at + 1}`);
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
    const targetsFor = (source) => validTargets(props.current.steps, source, props.current.dropOptions);
    const kbRect = (d, target) => {
        const t = targetRect(target);
        return { x: t.x + 14, y: t.y - 14, w: d.size.w, h: d.size.h };
    };
    const kbDrag = (d) => {
        const t = d.targets[d.at];
        return { source: d.source, rect: kbRect(d, t), target: t.index, targetPart: t.part, targets: d.targets, keyboard: true };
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
                        const at = d.targets.findIndex((t) => t.index === Number(key) - 1);
                        if (at < 0) {
                            setMessage(`${nameOf(d.source)} does not fit in step ${key}`);
                            return;
                        }
                        d.at = at;
                    } else {
                        const dir = key === "ArrowUp" || key === "ArrowLeft" ? -1 : 1;
                        d.at = (d.at + dir + n) % n;
                    }
                    setDrag(kbDrag(d));
                    setMessage(`Step ${d.targets[d.at].index + 1}`);
                } else if (isPick) {
                    e.preventDefault();
                    const t = d.targets[d.at];
                    const target = t.index;
                    end();
                    commit(applyDrop(props.current.steps, d.source, t, props.current.dropOptions), target, d.source);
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
                    commit(applyDrop(p.steps, { from: "slot", index }, null, p.dropOptions), null);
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
            setDrag(kbDrag(next));
            setMessage(`${nameOf(source)} picked up. Step ${targets[0].index + 1}. Arrow keys to move, Enter to drop, Escape to cancel.`);
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [canvasRef, end],
    );

    return { drag, onPointerDown, onKeyDown, pressed, refused, removed, message };
}
