/**
 * @file DragLayer.jsx
 * @description Lifted copy of the dragged tile or step plus the landing outline
 * (handoff 6.2 / 6.4) and the refused "no" shake (6.5). Drawn inside the canvas,
 * in board units. Motion is CSS only; .motion-still turns it off.
 */

import React from "react";
import { slotRects } from "../board/layout";
import { acceptsDrop } from "./applyDrop";
import { box, CardLayer, GlyphLayer } from "../board/Tile";
import { StepContent } from "../board/StepSlot";
import styles from "./DragLayer.module.css";

const OUTSET = 7;

const Copy = ({ source, rect, steps, step, level, renderTimerValue, className, style }) => {
    const wide = rect.w > rect.h * 1.5;
    return (
        <div className={className} style={{ ...box(rect.x, rect.y, rect.w, rect.h), ...style }}>
            <CardLayer shape={wide ? "wide" : "square"} />
            {source.from === "slot" ? (
                <StepContent step={step || steps[source.index]} index={source.index} level={level} renderTimerValue={renderTimerValue} />
            ) : (
                <GlyphLayer cardType={source.cardType} value={source.value} level={level} cw={rect.w} ch={rect.h} />
            )}
        </div>
    );
};

const DragLayer = ({ drag, refused, removed, steps, level, renderTimerValue }) => {
    if (!drag && !refused && !removed) return null;
    const rects = slotRects();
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
                    className={`${styles.copy} ${styles.refused}`}
                    style={{ "--home-x": `${refused.home.x}px`, "--home-y": `${refused.home.y}px` }}
                />
            </div>
        );
    }
    const { source, rect, target } = drag;
    const targets = rects.map((_, i) => i).filter((i) => i === target || acceptsDrop(steps, source, i));
    return (
        <div className={styles.layer} data-testid="drag-layer" aria-hidden="true">
            {targets.map((i) => {
                const t = rects[i];
                return (
                    <div
                        key={i}
                        className={`${styles.outline} ${i === target ? styles.near : ""}`}
                        style={box(t.x - OUTSET, t.y - OUTSET, t.w + 2 * OUTSET, t.h + 2 * OUTSET)}
                        data-landing-index={i === target ? target : undefined}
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
                className={`${styles.copy} lifted a-peel`}
            />
        </div>
    );
};

export default DragLayer;
