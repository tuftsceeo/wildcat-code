/**
 * @file StepSlot.jsx
 * @description One numbered step slot (handoff 4.2 / 5.3). Left half = which
 * thing (direction, timer, sensor identity), right half = its value.
 */

import React from "react";
import { G, slotRects } from "./layout";
import { box, CardLayer, GlyphLayer, labelFor, EmptySpot, SPOT_X, SPOT_Y } from "./Tile";
import { hasValueSpot, isIncomplete } from "../model";
import styles from "./StepSlot.module.css";

const RIGHT_X = SPOT_X;
const RIGHT_Y = SPOT_Y;

const SENSOR_ID = {
    color: { value: "colorSensor", w: 85.52, h: 85.52 },
    button: { value: "buttonDevice", w: 76.43, h: 76.42 },
};

/**
 * Value card (half size) inside a step: on the value spot, or left-justified
 * (spec 6a). Draggable on its own as part "value" when index is given.
 */
const ValueCard = ({ cardType, value, level, className, x = RIGHT_X, index }) => (
    <div
        className={`${styles.part} ${className || ""}`}
        style={box(x, RIGHT_Y, G.SQ_W, G.SQ_H)}
        data-card-type={cardType}
        data-value={value}
        data-drag={index !== undefined ? "slot" : undefined}
        data-step-index={index}
        data-part={index !== undefined ? "value" : undefined}
    >
        <CardLayer shape="square" />
        <GlyphLayer cardType={cardType} value={value} level={level} cw={G.SQ_W} ch={G.SQ_H} />
    </div>
);

/** @returns {boolean} The step is drawn on a wide thing card (spec 2); a colour/button with icons off is a value card alone */
export const hasThingCard = (step, opts = {}) =>
    !!step && !((step.kind === "color" || step.kind === "button") && !opts.componentIcons);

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
            return step.color ? `Wait for ${labelFor(step.color)}` : "Colour sensor, needs a colour";
        case "button":
            return step.button ? `Wait for button ${labelFor(step.button)}` : "Button sensor, needs a button card";
        default:
            return "";
    }
};

/**
 * Contents of a filled step. `opts` = {componentIcons, hidden}; `valueIndex`
 * makes the value card draggable on its own; `spotClass` is added to an empty spot.
 */
export const StepContent = ({ step, index, level, renderTimerValue, arrive = 0, opts = {}, valueIndex, spotClass, hideValue }) => {
    switch (step.kind) {
        case "motor":
            return (
                <>
                    <div className={styles.part} style={box(0, 0, G.WIDE_W, G.WIDE_H)} data-card-type="direction" data-value={step.direction}>
                        <GlyphLayer cardType="direction" value={step.direction} level={level} cw={G.WIDE_W} ch={G.WIDE_H} className="a-spin" />
                    </div>
                    {step.speed && !hideValue ? (
                        <ValueCard
                            key={arrive}
                            cardType="speed"
                            value={step.speed}
                            level={level}
                            index={valueIndex}
                            className={arrive ? styles[`arrive-${step.speed}`] : ""}
                        />
                    ) : (
                        hasValueSpot(step, opts) && <EmptySpot />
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
            if (!opts.componentIcons) {
                // Icons off: the value card alone, left-justified (spec 6a)
                return value && !hideValue ? <ValueCard cardType={step.kind} value={value} level={level} x={G.VALUE_INSET} index={valueIndex} /> : null;
            }
            return (
                <>
                    <div className={styles.part} style={box(G.VALUE_INSET, 0, id.w, G.WIDE_H)} data-card-type="sensor-identity" data-value={id.value}>
                        <GlyphLayer cardType="sensor-identity" value={id.value} level="paper" cw={id.w} ch={G.WIDE_H} />
                    </div>
                    {value && !hideValue ? (
                        <ValueCard cardType={step.kind} value={value} level={level} index={valueIndex} />
                    ) : (
                        <EmptySpot className={spotClass} data-incomplete="true" />
                    )}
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
 * @param {Object} [props.opts] - {componentIcons, hidden} (spec 3, 6)
 * @param {"card"|"value"} [props.draggingPart] - Only the value card is being dragged (the rest stays)
 * @param {number} [props.nudge] - Counter of refused Go taps: an incomplete spot breathes once more
 */
const StepSlot = ({ index, step, level, running, done, renderTimerValue, dragging, pressed = 0, arrived = false, opts = {}, draggingPart, nudge = 0 }) => {
    const valueOnly = dragging && draggingPart === "value";
    const spotClass = [styles.incomplete, nudge > 0 && (nudge % 2 ? styles.nudgeA : styles.nudgeB)].filter(Boolean).join(" ");
    const r = slotRects()[index];
    const cls = [styles.slot, step ? styles.filled : styles.empty, step && !running && "a-edgelift", running && "lifted", running && styles.running, done && styles.done, dragging && !valueOnly && styles.dragging, pressed > 0 && (pressed % 2 ? styles.pressA : styles.pressB)]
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
                data-incomplete={isIncomplete(step) ? "true" : undefined}
                role="group"
                tabIndex={0}
                aria-label={`Step ${index + 1}: ${describe(step)}`}
            >
                {step && (!dragging || valueOnly) && (
                    <>
                        {hasThingCard(step, opts) && <CardLayer shape="wide" />}
                        <StepContent
                            step={step}
                            index={index}
                            level={level}
                            renderTimerValue={renderTimerValue}
                            arrive={arrived ? pressed : 0}
                            opts={opts}
                            valueIndex={index}
                            spotClass={spotClass}
                            hideValue={valueOnly}
                        />
                    </>
                )}
            </div>
        </>
    );
};

export default StepSlot;
