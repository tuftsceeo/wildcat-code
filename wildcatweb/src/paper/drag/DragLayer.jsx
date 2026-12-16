/**
 * @file DragLayer.jsx
 * @description Lifted copy of the dragged tile or step plus the landing outline
 * (handoff 6.2 / 6.4). Drawn inside the canvas, in board units. Static (no motion yet).
 */

import React from "react";
import { slotRects } from "../board/layout";
import { box, CardLayer, GlyphLayer } from "../board/Tile";
import { StepContent } from "../board/StepSlot";
import styles from "./DragLayer.module.css";

const OUTSET = 7;

const DragLayer = ({ drag, steps, level, renderTimerValue }) => {
    if (!drag) return null;
    const { source, rect, target } = drag;
    const t = target !== null ? slotRects()[target] : null;
    const wide = rect.w > rect.h * 1.5;
    return (
        <div className={styles.layer} data-testid="drag-layer" aria-hidden="true">
            {t && (
                <div
                    className={styles.outline}
                    style={box(t.x - OUTSET, t.y - OUTSET, t.w + 2 * OUTSET, t.h + 2 * OUTSET)}
                    data-landing-index={target}
                />
            )}
            <div className={styles.copy} style={box(rect.x, rect.y, rect.w, rect.h)}>
                <CardLayer shape={wide ? "wide" : "square"} />
                {source.from === "slot" ? (
                    <StepContent step={steps[source.index]} index={source.index} level={level} renderTimerValue={renderTimerValue} />
                ) : (
                    <GlyphLayer cardType={source.cardType} value={source.value} level={level} cw={rect.w} ch={rect.h} />
                )}
            </div>
        </div>
    );
};

export default DragLayer;
