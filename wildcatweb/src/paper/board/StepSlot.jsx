/**
 * @file StepSlot.jsx
 * @description One numbered step slot (handoff 4.2 / 5.3). Left half = which
 * thing (direction, timer, sensor identity), right half = its value.
 */

import React, { useLayoutEffect, useRef, useState } from "react";
import { G, slotRect } from "./layout";
import { box, CardLayer, GlyphLayer, labelFor, EmptySpot, SPOT_X, SPOT_Y } from "./Tile";
import { hasValueSpot, isIncomplete } from "../model";
import { runPhaseFor, RUN_TAG, RUN_SPOKEN } from "../run/runPhase";
import styles from "./StepSlot.module.css";

const RIGHT_X = SPOT_X;
const RIGHT_Y = SPOT_Y;

/** Run-state outline (option A): gap outside the slot, clear of the 1.03 running lift */
const RUN_OUTSET = 12;
/** Run-state tag: how far its top sits above the slot */
const RUN_TAG_DY = 32;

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

/** Sensor identity glyph on the left of a colour/button thing card */
const SensorGlyph = ({ kind }) => {
    const id = SENSOR_ID[kind];
    return (
        <div className={styles.part} style={box(G.VALUE_INSET, 0, id.w, G.WIDE_H)} data-card-type="sensor-identity" data-value={id.value}>
            <GlyphLayer cardType="sensor-identity" value={id.value} level="paper" cw={id.w} ch={G.WIDE_H} />
        </div>
    );
};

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
export const StepContent = ({ step, index, level, renderTimerValue, arrive = 0, opts = {}, valueIndex, spotClass, hideValue, sensorAnim }) => {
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
            const value = step.kind === "color" ? step.color : step.button;
            if (!opts.componentIcons) {
                // Icons off: the value card alone, left-justified (spec 6a)
                return value && !hideValue ? (
                    <ValueCard
                        key={sensorAnim ? `v${sensorAnim.key}` : undefined}
                        cardType={step.kind}
                        value={value}
                        level={level}
                        x={G.VALUE_INSET}
                        index={valueIndex}
                        className={sensorAnim ? sensorAnim.value : ""}
                    />
                ) : null;
            }
            return (
                <>
                    <div key={sensorAnim ? `s${sensorAnim.key}` : undefined} className={`${styles.layer} ${sensorAnim ? sensorAnim.sensor : ""}`}>
                        <SensorGlyph kind={step.kind} />
                    </div>
                    {value && !hideValue ? (
                        <ValueCard
                            key={sensorAnim ? `v${sensorAnim.key}` : undefined}
                            cardType={step.kind}
                            value={value}
                            level={level}
                            index={valueIndex}
                            className={sensorAnim ? sensorAnim.value : ""}
                        />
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
 * @param {boolean} [props.sensorArrived] - The last drop here was a colour/button value on an empty slot with icons on (spec 6b)
 * @param {number} [props.stagger] - Colour/button steps above this one (spec 6c: 80 ms apart, top to bottom)
 */
const StepSlot = ({ index, step, level, running, done, renderTimerValue, dragging, pressed = 0, arrived = false, opts = {}, draggingPart, nudge = 0, sensorArrived = false, stagger = 0 }) => {
    const valueOnly = dragging && draggingPart === "value";
    // Component icons switched with this step on the board (spec 6c)
    const icons = !!opts.componentIcons;
    const sensorValue = step && (step.kind === "color" || step.kind === "button") && (step.color || step.button);
    const prevIcons = useRef(icons);
    const [toggled, setToggled] = useState(null);
    const pressAtToggle = useRef(0); // a 6b arrival from before the switch does not replay
    const slotRef = useRef(null);
    useLayoutEffect(() => {
        if (prevIcons.current === icons) return undefined;
        prevIcons.current = icons;
        pressAtToggle.current = pressed;
        // Still: no 6c motion, the new layout simply appears
        const still = !!(slotRef.current && slotRef.current.closest(".motion-still"));
        if (!sensorValue || still) return setToggled(null);
        setToggled((t) => ({ mode: icons ? "on" : "off", n: t ? t.n + 1 : 1 }));
        const t = setTimeout(() => setToggled(null), 700 + stagger * 80);
        return () => clearTimeout(t);
    }, [icons]); // eslint-disable-line react-hooks/exhaustive-deps
    let sensorAnim = null;
    if (toggled && sensorValue) {
        sensorAnim = toggled.mode === "on"
            ? { key: `t${toggled.n}`, sensor: styles.riseIn, value: styles.slideIn }
            : { key: `t${toggled.n}`, sensor: "", value: styles.slideOut };
    } else if (sensorArrived && pressed > pressAtToggle.current) {
        sensorAnim = { key: `d${pressed}`, sensor: styles.rise, value: styles.settle };
    }
    const spotClass = [styles.incomplete, nudge > 0 && (nudge % 2 ? styles.nudgeA : styles.nudgeB)].filter(Boolean).join(" ");
    const r = slotRect(index);
    // Run state (option A): solid outline, filled number and tag on the running step
    const phase = running ? runPhaseFor(step) : null;
    const cls = [styles.slot, step ? styles.filled : styles.empty, step && !running && "a-edgelift", running && "lifted", running && styles.running, done && styles.done, dragging && !valueOnly && styles.dragging, pressed > 0 && !sensorArrived && (pressed % 2 ? styles.pressA : styles.pressB)]
        .filter(Boolean)
        .join(" ");
    return (
        <>
            <div
                className={styles.number}
                style={box(G.STEP_X + G.NUMBER_DX, r.y, G.NUMBER_W, G.WIDE_H)}
                aria-hidden="true"
            >
                {phase ? (
                    <span className={styles.numberBadge} data-phase={phase}>
                        {index + 1}
                    </span>
                ) : (
                    index + 1
                )}
            </div>
            <div
                ref={slotRef}
                className={cls}
                style={{ ...box(r.x, r.y, r.w, r.h), "--step-seconds": step && step.kind === "time" ? `${step.seconds}s` : undefined, "--spot-shift": `${RIGHT_X - G.VALUE_INSET}px`, "--stagger": stagger }}
                data-step-index={index}
                data-drag={step ? "slot" : undefined}
                data-kind={step ? step.kind : "empty"}
                data-incomplete={isIncomplete(step) ? "true" : undefined}
                role="group"
                tabIndex={0}
                aria-label={`Step ${index + 1}: ${describe(step)}${phase ? `, ${RUN_SPOKEN[phase]}` : ""}`}
                aria-current={phase ? "step" : undefined}
            >
                {step && (!dragging || valueOnly) && (
                    <>
                        {hasThingCard(step, opts) && (
                            <div key={sensorAnim ? `c${sensorAnim.key}` : undefined} className={`${styles.layer} ${sensorAnim ? sensorAnim.sensor : ""}`}>
                                <CardLayer shape="wide" />
                            </div>
                        )}
                        {sensorAnim && toggled && toggled.mode === "off" && (
                            <div key={`g${sensorAnim.key}`} className={`${styles.layer} ${styles.fadeOut}`} aria-hidden="true">
                                <CardLayer shape="wide" />
                                <SensorGlyph kind={step.kind} />
                            </div>
                        )}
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
                            sensorAnim={sensorAnim}
                        />
                    </>
                )}
            </div>
            {phase && (
                <>
                    <div
                        className={styles.runOutline}
                        data-phase={phase}
                        style={box(r.x - RUN_OUTSET, r.y - RUN_OUTSET, r.w + 2 * RUN_OUTSET, r.h + 2 * RUN_OUTSET)}
                        aria-hidden="true"
                    />
                    <div className={styles.runTagRow} style={box(r.x, r.y - RUN_TAG_DY, r.w + RUN_OUTSET, RUN_TAG_DY)} aria-hidden="true">
                        <span className={styles.runTag} data-phase={phase}>
                            {RUN_TAG[phase]}
                        </span>
                    </div>
                </>
            )}
        </>
    );
};

export default StepSlot;
