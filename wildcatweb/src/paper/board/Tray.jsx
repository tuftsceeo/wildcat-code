/**
 * @file Tray.jsx
 * @description Tray groups (handoff 5.4): one per card type; hidden types are not rendered.
 */

import React, { useEffect, useState } from "react";
import { trayTiles, levelFor } from "./layout";
import Tile, { GlyphLayer, box } from "./Tile";
import styles from "./Tray.module.css";

/**
 * @param {Object} props
 * @param {string} props.level - Picture level
 * @param {Object} [props.hidden] - cardType -> bool
 * @param {Object} [props.lift] - {cardType, value, rect} of a tray tile being dragged (handoff 6.8)
 * @param {React.Ref} [props.scrollRef] - Scrolling element; on a taller board the trays follow its scroll
 * @param {number} [props.scale=1] - Board scale (CSS px per board unit)
 * @param {number} [props.maxFollow=0] - How far the trays may follow, in board units
 */
const phaseFor = (t, lift, dy = 0) => {
    if (!lift || lift.cardType !== t.cardType || lift.value !== t.value) return undefined;
    const away = Math.abs(lift.rect.x - t.x) >= t.w || Math.abs(lift.rect.y - (t.y + dy)) >= t.h;
    return away ? "refill" : "lifted";
};

/** Direction tray cards show their empty speed spot unless speed is hidden (spec 3) */
export const hasSpot = (t, hidden = {}) =>
    t.cardType === "direction" && t.value !== "stop-motor" && !hidden.speed;

/** Board-unit offset that keeps the trays in view while a taller board scrolls */
export const followOffset = (scrollTop, scale, maxFollow) => Math.min(Math.max(0, scrollTop / (scale || 1)), Math.max(0, maxFollow));

const useFollow = (scrollRef, scale, maxFollow) => {
    const [dy, setDy] = useState(0);
    useEffect(() => {
        const el = scrollRef && scrollRef.current;
        if (!el || !maxFollow) {
            setDy(0);
            return undefined;
        }
        let frame = 0;
        const update = () => {
            frame = 0;
            setDy(followOffset(el.scrollTop, scale, maxFollow));
        };
        const onScroll = () => {
            if (!frame) frame = window.requestAnimationFrame(update);
        };
        update();
        el.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            el.removeEventListener("scroll", onScroll);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, [scrollRef, scale, maxFollow]);
    return dy;
};

const Tray = ({ level, hidden = {}, lift, scrollRef, scale = 1, maxFollow = 0 }) => {
    const dy = useFollow(scrollRef, scale, maxFollow);
    return (
    <div
        className={styles.tray}
        data-tray-level={levelFor(level, "default")}
        data-tray-dy={dy}
        style={dy ? { transform: `translateY(${dy}px)` } : undefined}
    >
        {trayTiles(level, hidden).map((t) =>
            t.cardType === "sensor-identity" ? (
                <div key={`${t.cardType}-${t.value}`} className={styles.identity} style={box(t.x, t.y, t.w, t.h)}>
                    <GlyphLayer cardType={t.cardType} value={t.value} level={level} cw={t.w} ch={t.h} />
                </div>
            ) : (
                <Tile key={`${t.cardType}-${t.value}`} {...t} level={level} drag="tray" phase={phaseFor(t, lift, dy)} spot={hasSpot(t, hidden)} />
            ),
        )}
    </div>
    );
};

export default Tray;
