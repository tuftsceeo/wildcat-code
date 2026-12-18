/**
 * @file DragLayer.jsx
 * @description Lifted copy of the dragged tile or step plus the landing outline
 * (handoff 6.2 / 6.4) and the refused "no" shake (6.5). Drawn inside the canvas,
 * in board units. Motion is CSS only; .motion-still turns it off.
 */

import React from "react";
import { targetRect } from "../board/layout";
import { box, GlyphLayer, CardLayer, TileFace } from "../board/Tile";
import { StepContent, hasThingCard } from "../board/StepSlot";
import { hasSpot } from "../board/Tray";
import { valueOf } from "../model";
import styles from "./DragLayer.module.css";

const OUTSET = 7;

const Copy = ({ source, rect, steps, step, level, renderTimerValue, className, style, opts = {} }) => {
    const wide = rect.w > rect.h * 1.5;
    const s = step || (source.from === "slot" ? steps[source.index] : null);
    // A value card dragged out of a step: the half-size card only (spec 2)
    const value = source.from === "slot" && source.part === "value" ? valueOf(s) : null;
    let face;
    if (value) {
        face = (
            <>
                <CardLayer shape="square" />
                <GlyphLayer cardType={value.cardType} value={value.value} level={level} cw={rect.w} ch={rect.h} />
            </>
        );
    } else if (source.from === "slot") {
        face = (
            <>
                {hasThingCard(s, opts) && <CardLayer shape="wide" />}
                <StepContent step={s} index={source.index} level={level} renderTimerValue={renderTimerValue} opts={opts} />
            </>
        );
    } else {
        face = (
            <TileFace
                cardType={source.cardType}
                value={source.value}
                level={level}
                w={rect.w}
                h={rect.h}
                shape={wide ? "wide" : "square"}
                spot={hasSpot(source, opts.hidden)}
            />
        );
    }
    return (
        <div className={className} style={{ ...box(rect.x, rect.y, rect.w, rect.h), ...style }}>
            {face}
        </div>
    );
};

const DragLayer = ({ drag, refused, removed, steps, level, renderTimerValue, opts }) => {
    if (!drag && !refused && !removed) return null;
    if (!drag && !refused) {
        // Removed step: shrinks to .9 and fades where it was dropped (handoff 6.6)
        return (
            <div className={styles.layer} data-testid="drag-layer" aria-hidden="true">
                <Copy
                    key={removed.n}
                    source={{ from: "slot", index: 0 }}
                    step={removed.step}
                    rect={removed.rect}
                    steps={steps}
                    level={level}
                    renderTimerValue={renderTimerValue}
                    opts={opts}
                    className={`${styles.copy} ${styles.removed}`}
                />
            </div>
        );
    }
    if (!drag) {
        // Refused drop: shake, then travel home and fade (handoff 6.5)
        if (refused.source.from === "slot" && !steps[refused.source.index]) return null;
        return (
            <div className={styles.layer} data-testid="drag-layer" aria-hidden="true">
                <Copy
                    {...refused}
                    steps={steps}
                    level={level}
                    renderTimerValue={renderTimerValue}
                    opts={opts}
                    className={`${styles.copy} ${styles.refused}`}
                    style={{ "--home-x": `${refused.home.x}px`, "--home-y": `${refused.home.y}px` }}
                />
            </div>
        );
    }
    const { source, rect, target, targetPart } = drag;
    const targets = drag.targets || [];
    return (
        <div className={styles.layer} data-testid="drag-layer" aria-hidden="true">
            {targets.map((tg) => {
                const i = tg.index;
                const near = i === target && tg.part === targetPart;
                const t = targetRect(tg);
                return (
                    <div
                        key={`${i}-${tg.part}`}
                        className={`${styles.outline} ${near ? styles.near : ""}`}
                        style={box(t.x - OUTSET, t.y - OUTSET, t.w + 2 * OUTSET, t.h + 2 * OUTSET)}
                        data-landing-index={near ? target : undefined}
                        data-target-part={tg.part}
                        data-target-index={i}
                    />
                );
            })}
            <Copy
                source={source}
                rect={rect}
                steps={steps}
                level={level}
                renderTimerValue={renderTimerValue}
                opts={opts}
                className={`${styles.copy} lifted a-peel`}
            />
        </div>
    );
};

export default DragLayer;
