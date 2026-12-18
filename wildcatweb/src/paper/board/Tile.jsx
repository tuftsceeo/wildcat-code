/**
 * @file Tile.jsx
 * @description A card with one glyph (handoff 5.2), or a bare glyph. Static:
 * carries data-card-type / data-value so drag can be wired later.
 */

import React from "react";
import { CARD_WIDE, CARD_SQUARE, GLYPHS, STANDALONE } from "../artwork/assets";
import { AVAILABLE_LEVELS, TIMER_DEFAULT } from "../model";
import { G, levelFor } from "./layout";
import styles from "./Tile.module.css";

/** Absolute box style in board units */
export const box = (x, y, w, h) => ({ left: x, top: y, width: w, height: h });

/** @returns {string} Accessible name from a glyph value, e.g. "no-color" -> "No color" */
export const labelFor = (value) => {
    // Same words as the regular app: the timer card is a Wait card
    if (value === "timer") return "Wait";
    const s = String(value).replace(/-/g, " ");
    return s.charAt(0).toUpperCase() + s.slice(1);
};

/** Verbatim SVG artwork at a given box */
export const Svg = ({ svg, style, className }) => (
    <div
        className={`${styles.layer} ${className || ""}`}
        style={style}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: svg }}
    />
);

/** Labelled frame shown for levels without artwork (Photo, AAC, App) */
export const Placeholder = ({ label, style }) => (
    <div className={`${styles.layer} ${styles.placeholder}`} style={style} aria-hidden="true">
        {label}
    </div>
);

/** @returns {{w,h,svg|null}} Glyph artwork for a tile at a level (svg null if unavailable) */
export const glyphFor = (cardType, value, levelOrMap) => {
    const level = levelFor(levelOrMap, cardType);
    const ok = AVAILABLE_LEVELS.includes(level);
    if (cardType === "sensor-identity") {
        const std = STANDALONE[value];
        return { w: std.w, h: std.h, svg: ok ? std.svg : null };
    }
    const entry = GLYPHS[cardType] && GLYPHS[cardType][value];
    if (!entry) return null;
    if (cardType === "direction") {
        const e = entry[level] || entry.paper;
        return { w: e.w, h: e.h, svg: ok && entry[level] ? e.svg : null };
    }
    return { w: entry.w, h: entry.h, svg: ok ? entry.svg : null };
};

/** Glyph anchoring (handoff section 3) inside a card of size cw x ch */
export const anchorFor = (cardType, value, gw, gh, cw, ch) => {
    if (cardType === "direction") return { left: 8.5, top: (ch - gh) / 2 };
    if (cardType === "speed") {
        const nudge = value === "medium" ? 4.13 : 0;
        return { left: (cw - gw) / 2 + nudge, top: ch - 4.5 - gh };
    }
    return { left: (cw - gw) / 2, top: (ch - gh) / 2 };
};

/** Glyph layer placed inside a card area at (dx, dy) */
export const GlyphLayer = ({ cardType, value, level, cw, ch, dx = 0, dy = 0, className }) => {
    const g = glyphFor(cardType, value, level);
    if (!g) return null;
    const a = anchorFor(cardType, value, g.w, g.h, cw, ch);
    const style = box(dx + a.left, dy + a.top, g.w, g.h);
    return g.svg ? <Svg svg={g.svg} style={style} className={className} /> : <Placeholder label={levelFor(level, cardType)} style={style} />;
};

/** Card artwork (visible rect at dx,dy; svg sits 1.5 units up/left) */
export const CardLayer = ({ shape, dx = 0, dy = 0 }) =>
    shape === "wide" ? (
        <Svg svg={CARD_WIDE} style={box(dx - 1.5, dy - 1.5, 251.1, 126.87)} />
    ) : (
        <Svg svg={CARD_SQUARE} style={box(dx - 1.5, dy - 1.5, 116.62, 100.23)} />
    );

/** Value spot / square position inside a wide card (spec 3, handoff 4.2) */
export const SPOT_X = G.WIDE_W - G.VALUE_INSET - G.SQ_W;
export const SPOT_Y = (G.WIDE_H - G.SQ_H) / 2;

/** Empty dashed value spot (spec 3) */
export const EmptySpot = ({ className, ...rest }) => (
    <div className={`${styles.spot} ${className || ""}`} style={box(SPOT_X, SPOT_Y, G.SQ_W, G.SQ_H)} aria-hidden="true" {...rest} />
);

/**
 * Card face of a tray tile (also used for its lifted copy): card, glyph, and
 * for wide cards the value spot. The timer is a thing card: bare clock on the
 * left, number square on the right (spec 4).
 *
 * @param {boolean} [props.spot] - Direction card shows an empty value spot
 */
export const TileFace = ({ cardType, value, level, w, h, shape, spot }) => {
    if (cardType === "time") {
        return (
            <>
                <CardLayer shape="wide" />
                <GlyphLayer cardType="time" value={value} level={level} cw={G.SQ_W} ch={G.SQ_H} dx={G.VALUE_INSET} dy={SPOT_Y} />
                <div className={styles.layer} style={box(SPOT_X, SPOT_Y, G.SQ_W, G.SQ_H)}>
                    <CardLayer shape="square" />
                    <div className={styles.number}>{TIMER_DEFAULT}</div>
                </div>
            </>
        );
    }
    return (
        <>
            <CardLayer shape={shape} />
            <GlyphLayer cardType={cardType} value={value} level={level} cw={w} ch={h} />
            {spot && <EmptySpot />}
        </>
    );
};

/**
 * A tray tile: card + glyph at an absolute board position
 *
 * @param {Object} props
 * @param {string} props.cardType - One of CARD_TYPES
 * @param {string} props.value - Glyph name
 * @param {string} props.level - Picture level
 * @param {number} props.x
 * @param {number} props.y
 * @param {"wide"|"square"} props.shape
 * @param {string} [props.drag] - data-drag marker ("tray") for usePointerDrag
 * @param {boolean} [props.spot] - Show an empty value spot (direction cards, spec 3)
 * @param {"lifted"|"refill"} [props.phase] - Tray state while its copy is dragged (handoff 6.8)
 */
const Tile = ({ cardType, value, level, x, y, shape = "square", drag, phase, spot }) => {
    const w = shape === "wide" ? G.WIDE_W : G.SQ_W;
    const h = shape === "wide" ? G.WIDE_H : G.SQ_H;
    return (
        <div
            className={[styles.tile, drag && "a-edgelift", phase === "lifted" && styles.trayLifted, phase === "refill" && styles.trayRefill].filter(Boolean).join(" ")}
            style={box(x, y, w, h)}
            role={drag ? "button" : "img"}
            tabIndex={drag ? 0 : undefined}
            aria-label={drag ? `${labelFor(value)} card` : labelFor(value)}
            data-card-type={cardType}
            data-value={value}
            data-drag={drag}
        >
            <TileFace cardType={cardType} value={value} level={level} w={w} h={h} shape={shape} spot={spot} />
        </div>
    );
};

export default Tile;
