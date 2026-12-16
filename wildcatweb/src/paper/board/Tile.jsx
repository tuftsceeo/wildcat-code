/**
 * @file Tile.jsx
 * @description A card with one glyph (handoff 5.2), or a bare glyph. Static:
 * carries data-card-type / data-value so drag can be wired later.
 */

import React from "react";
import { CARD_WIDE, CARD_SQUARE, GLYPHS, STANDALONE } from "../artwork/assets";
import { AVAILABLE_LEVELS } from "../model";
import { G, levelFor } from "./layout";
import styles from "./Tile.module.css";

/** Absolute box style in board units */
export const box = (x, y, w, h) => ({ left: x, top: y, width: w, height: h });

/** @returns {string} Accessible name from a glyph value, e.g. "no-color" -> "No color" */
export const labelFor = (value) => {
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
 * @param {"lifted"|"refill"} [props.phase] - Tray state while its copy is dragged (handoff 6.8)
 */
const Tile = ({ cardType, value, level, x, y, shape = "square", drag, phase }) => {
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
            <CardLayer shape={shape} />
            <GlyphLayer cardType={cardType} value={value} level={level} cw={w} ch={h} />
        </div>
    );
};

export default Tile;
