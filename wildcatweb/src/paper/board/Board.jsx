/**
 * @file Board.jsx
 * @description The Orbit planning board: a fixed 1280 x 1068.23 canvas scaled to
 * fit the viewport. Stops shrinking when a square tile would be 48 px (then scrolls).
 * Tray tiles and placed steps are dragged with pointer events (usePointerDrag).
 */

import React, { useEffect, useRef, useState } from "react";
import { DIVIDER } from "../artwork/assets";
import { STEP_COUNT } from "../model";
import { CANVAS, G, MIN_SCALE, TOP_BAR_H, senseCenter, extraHeight, goStopOffset, goStopShift } from "./layout";
import StepSlot from "./StepSlot";
import Tray from "./Tray";
import TopBar from "./TopBar";
import GoStop from "./GoStop";
import Check from "./Check";
import DragLayer from "../drag/DragLayer";
import usePointerDrag from "../drag/usePointerDrag";
import { box, Svg } from "./Tile";
import LiveRegion from "../a11y/LiveRegion";
import styles from "./Board.module.css";

// The top bar is fixed chrome (CSS px), so the scaled board shows y = TOP_BAR_H .. CANVAS.h
const CHROME_PX = 56;
const VISIBLE_H = CANVAS.h - TOP_BAR_H;

// Divider drawn longer on a taller board (more than six steps)
const STRETCHED_DIVIDER = DIVIDER.svg.replace("<svg ", '<svg preserveAspectRatio="none" ');

const fitScale = () => {
    if (typeof window === "undefined") return 1;
    const s = Math.min(window.innerWidth / CANVAS.w, (window.innerHeight - CHROME_PX) / VISIBLE_H);
    return Math.max(MIN_SCALE, s);
};

const Header = ({ x, label }) => (
    <div className={styles.header} style={box(x, G.HEADER_Y, G.WIDE_W, G.HEADER_H)} aria-hidden="true">
        {label}
    </div>
);

/**
 * @param {Object} props
 * @param {Array} props.steps - STEP_COUNT steps (see model.js)
 * @param {string} [props.level="paper"] - Picture level
 * @param {Object} [props.levels] - Per-key levels (direction, speed, color, button, time,
 *   controls); keys left out use `level`
 * @param {boolean} [props.componentIcons] - Sensor icons as row labels / on sensor steps
 *   (SENSE column shifted right); when left out, a single `level` other than "paper" shows them
 * @param {Object} [props.hidden] - cardType -> bool; hidden trays are not rendered
 * @param {number|null} [props.runningStepIndex]
 * @param {number[]} [props.doneStepIndexes]
 * @param {boolean} [props.running] - A program is running (defaults to runningStepIndex != null)
 * @param {Function} [props.onGo]
 * @param {Function} [props.onStop]
 * @param {Function} [props.onOpenSettings]
 * @param {Function} [props.onBluetooth]
 * @param {boolean} [props.bluetoothConnected] - Robot (or simulated hub) connected
 * @param {Function} [props.onUndo]
 * @param {boolean} [props.canUndo]
 * @param {string} [props.undoMode="undo"] - "off" hides Undo, "redo" adds Redo
 * @param {Function} [props.onRedo]
 * @param {boolean} [props.canRedo]
 * @param {Function} [props.renderTimerValue] - (index, step) => node
 * @param {React.Ref} [props.canvasRef] - Ref to the unscaled canvas element (for hit-testing)
 * @param {React.ReactNode} [props.children] - Extra layers drawn in board units
 * @param {Function} [props.onStepsChange] - (newSteps) => void, after a drop
 * @param {Function} [props.onTapStep] - (index) => void, tap on a placed step
 * @param {boolean} [props.locked] - Placed steps can't be dragged (stepper open)
 * @param {number} [props.nudgeIncomplete] - Counter of Go taps refused because a step is incomplete
 */
const Board = ({
    steps,
    level: defaultLevel = "paper",
    levels,
    componentIcons,
    hidden = {},
    runningStepIndex = null,
    doneStepIndexes = [],
    running,
    onGo,
    onStop,
    onOpenSettings,
    onBluetooth,
    bluetoothConnected = false,
    onUndo,
    canUndo,
    undoMode = "undo",
    onRedo,
    canRedo,
    renderTimerValue,
    canvasRef,
    children,
    onStepsChange,
    onTapStep,
    locked = false,
    nudgeIncomplete = 0,
}) => {
    const level = levels || componentIcons !== undefined
        ? { ...levels, sensorIdentity: componentIcons ? "paper-color" : "paper", default: defaultLevel }
        : defaultLevel;
    const [scale, setScale] = useState(fitScale);
    useEffect(() => {
        const onResize = () => setScale(fitScale());
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    const viewportRef = useRef(null);
    const ownCanvasRef = useRef(null);
    const ref = canvasRef || ownCanvasRef;

    const dropOptions = { componentIcons: !!componentIcons, hidden };
    const isRunning = running !== undefined ? running : runningStepIndex !== null;
    const list = steps || Array(STEP_COUNT).fill(null);
    // Step counts above six make the board taller (the scale still fits a six-step board; the page scrolls)
    const extra = extraHeight(list.length);
    const { drag, onPointerDown, onKeyDown, pressed, refused, removed, message } = usePointerDrag({ canvasRef: ref, steps: list, onStepsChange, onTapStep, locked, dropOptions });
    const moving = drag || refused;
    const draggedIndex = moving && moving.source.from === "slot" ? moving.source.index : null;
    const trayLift = drag && drag.source.from === "tray" && !drag.keyboard ? { ...drag.source, rect: drag.rect } : null;

    return (
        <div ref={viewportRef} className={styles.viewport} data-testid="paper-board">
            <TopBar
                width={CANVAS.w * scale}
                onUndo={onUndo}
                canUndo={canUndo}
                undoMode={undoMode}
                onRedo={onRedo}
                canRedo={canRedo}
                onBluetooth={onBluetooth}
                bluetoothConnected={bluetoothConnected}
                onOpenSettings={onOpenSettings}
            />
            <div className={styles.sizer} style={{ width: CANVAS.w * scale, height: (VISIBLE_H + extra) * scale }}>
                <div
                    ref={ref}
                    onPointerDown={onPointerDown}
                    onKeyDown={onKeyDown}
                    className={styles.canvas}
                    style={{
                        width: CANVAS.w,
                        height: CANVAS.h + extra,
                        transform: `scale(${scale}) translateY(${-TOP_BAR_H}px)`,
                    }}
                    data-scale={scale}
                    data-level={defaultLevel}
                >
                    {G.DIV_X.map((x) => (
                        <Svg key={x} svg={extra ? STRETCHED_DIVIDER : DIVIDER.svg} style={box(x, G.DIV_Y, G.DIV_W, G.DIV_H + extra)} />
                    ))}
                    <Header x={G.STEP_X} label="STEP" />
                    <Header x={G.ACTDIR_X} label="ACTION" />
                    <Header x={senseCenter(level) - G.WIDE_W / 2} label="SENSE" />
                    {list.map((step, i) => (
                        <StepSlot
                            key={i}
                            index={i}
                            step={step}
                            level={level}
                            running={runningStepIndex === i}
                            done={doneStepIndexes.includes(i)}
                            renderTimerValue={renderTimerValue}
                            dragging={draggedIndex === i}
                            pressed={pressed && pressed.index === i ? pressed.n : 0}
                            arrived={pressed && pressed.index === i && pressed.cardType === "speed"}
                            sensorArrived={!!(pressed && pressed.index === i && pressed.wasEmpty && componentIcons && (pressed.cardType === "color" || pressed.cardType === "button"))}
                            stagger={list.slice(0, i).filter((s) => s && (s.kind === "color" || s.kind === "button")).length}
                            opts={dropOptions}
                            draggingPart={moving && moving.source.part === "value" ? "value" : "card"}
                            nudge={nudgeIncomplete}
                        />
                    ))}
                    {doneStepIndexes.map((i) => (
                        <Check key={i} index={i} finale={!isRunning} />
                    ))}
                    <Tray level={level} hidden={hidden} lift={trayLift} scrollRef={viewportRef} scale={scale} maxFollow={extra} />
                    <GoStop running={isRunning} onGo={onGo} onStop={onStop} dy={goStopOffset(list.length)} dx={goStopShift(list.length)} />
                    {children}
                    <DragLayer drag={drag} refused={refused} removed={removed} steps={list} level={level} renderTimerValue={renderTimerValue} opts={dropOptions} />
                </div>
            </div>
            <LiveRegion message={message} testId="paper-drag-status" />
        </div>
    );
};

export default Board;
