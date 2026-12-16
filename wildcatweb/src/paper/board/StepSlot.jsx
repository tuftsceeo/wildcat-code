/**
 * @file StepSlot.jsx
 * @description One numbered step slot (handoff 4.2 / 5.3). Left half = which
 * thing (direction, timer, sensor identity), right half = its value.
 */

import React from "react";
import { G, slotRects, hasSensorIdentity } from "./layout";
import { box, CardLayer, GlyphLayer, labelFor } from "./Tile";
import styles from "./StepSlot.module.css";

const RIGHT_X = G.WIDE_W - G.VALUE_INSET - G.SQ_W;
const RIGHT_Y = (G.WIDE_H - G.SQ_H) / 2;

const SENSOR_ID = {
    color: { value: "colorSensor", w: 85.52, h: 85.52 },
    button: { value: "buttonDevice", w: 76.43, h: 76.42 },
};

/** Square value tile on the right of the step */
const RightTile = ({ cardType, value, level, className }) => (
    <div
        className={`${styles.part} ${className || ""}`}
        style={box(RIGHT_X, RIGHT_Y, G.SQ_W, G.SQ_H)}
        data-card-type={cardType}
        data-value={value}
    >
        <CardLayer shape="square" />
        <GlyphLayer cardType={cardType} value={value} level={level} cw={G.SQ_W} ch={G.SQ_H} />
    </div>
);

/** Describe a step for screen readers */
const describe = (step) => {
    if (!step) return "empty";
    switch (step.kind) {
        case "motor":
            return `${labelFor(step.direction)}${step.speed ? `, ${labelFor(step.speed)}` : ""}`;
        case "stop":
            return "Stop motor";
        case "time":
            return `Wait ${step.seconds} seconds`;
        case "color":
            return `Wait for ${labelFor(step.color)}`;
        case "button":
            return `Wait for button ${labelFor(step.button)}`;
        default:
            return "";
    }
};

export const StepContent = ({ step, index, level, renderTimerValue, arrive = 0 }) => {
    switch (step.kind) {
        case "motor":
            return (
                <>
                    <div className={styles.part} style={box(0, 0, G.WIDE_W, G.WIDE_H)} data-card-type="direction" data-value={step.direction}>
                        <GlyphLayer cardType="direction" value={step.direction} level={level} cw={G.WIDE_W} ch={G.WIDE_H} className="a-spin" />
                    </div>
                    {step.speed && (
                        <RightTile
                            key={arrive}
                            cardType="speed"
                            value={step.speed}
                            level={level}
                            className={arrive ? styles[`arrive-${step.speed}`] : ""}
                        />
                    )}
                </>
            );
        case "stop":
            return (
                <div className={styles.part} style={box(0, 0, G.WIDE_W, G.WIDE_H)} data-card-type="direction" data-value="stop-motor">
                    <GlyphLayer cardType="direction" value="stop-motor" level={level} cw={G.WIDE_W} ch={G.WIDE_H} />
                </div>
            );
        case "time":
            return (
                <>
                    <div className={styles.part} style={box(G.VALUE_INSET, RIGHT_Y, G.SQ_W, G.SQ_H)} data-card-type="time" data-value="timer">
                        <GlyphLayer cardType="time" value="timer" level={level} cw={G.SQ_W} ch={G.SQ_H} />
                    </div>
                    <div className={styles.part} style={box(RIGHT_X, RIGHT_Y, G.SQ_W, G.SQ_H)} data-value-for="time">
                        <CardLayer shape="square" />
                        <div className={styles.value}>
                            {renderTimerValue ? renderTimerValue(index, step) : step.seconds}
                        </div>
                    </div>
                </>
            );
        case "color":
        case "button": {
            const id = SENSOR_ID[step.kind];
            const value = step.kind === "color" ? step.color : step.button;
            return (
                <>
                    {hasSensorIdentity(level) && (
                        <GlyphLayer cardType="sensor-identity" value={id.value} level={level} cw={id.w} ch={G.WIDE_H} dx={G.VALUE_INSET} />
                    )}
                    <RightTile cardType={step.kind} value={value} level={level} />
                </>
            );
        }
        default:
            return null;
    }
};

/**
 * @param {Object} props
 * @param {number} props.index - 0-based step index
 * @param {Object|null} props.step - Step (see model.js)
 * @param {string} props.level - Picture level
 * @param {boolean} props.running - This step is running
 * @param {boolean} props.done - This step has finished
 * @param {Function} [props.renderTimerValue] - (index, step) => node for the timer value
 * @param {boolean} [props.dragging] - This step is being dragged (hidden in place)
 * @param {number} [props.pressed] - Counter of accepted drops here (plays the press, 6.3)
 * @param {boolean} [props.arrived] - The last drop here was a speed tile (animal arrives, 6.7)
 */
const StepSlot = ({ index, step, level, running, done, renderTimerValue, dragging, pressed = 0, arrived = false }) => {
    const r = slotRects()[index];
    const cls = [styles.slot, step ? styles.filled : styles.empty, step && !running && "a-edgelift", running && "lifted", running && styles.running, done && styles.done, dragging && styles.dragging, pressed > 0 && (pressed % 2 ? styles.pressA : styles.pressB)]
        .filter(Boolean)
        .join(" ");
    return (
        <>
            <div
                className={styles.number}
                style={box(G.STEP_X + G.NUMBER_DX, r.y, G.NUMBER_W, G.WIDE_H)}
                aria-hidden="true"
            >
                {index + 1}
            </div>
            <div
                className={cls}
                style={{ ...box(r.x, r.y, r.w, r.h), "--step-seconds": step && step.kind === "time" ? `${step.seconds}s` : undefined }}
                data-step-index={index}
                data-drag={step ? "slot" : undefined}
                data-kind={step ? step.kind : "empty"}
                role="group"
                tabIndex={0}
                aria-label={`Step ${index + 1}: ${describe(step)}`}
            >
                {step && !dragging && (
                    <>
                        <CardLayer shape="wide" />
                        <StepContent step={step} index={index} level={level} renderTimerValue={renderTimerValue} arrive={arrived ? pressed : 0} />
                    </>
                )}
            </div>
        </>
    );
};

export default StepSlot;
