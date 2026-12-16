/**
 * @file layout.js
 * @description Board geometry for paper mode, in board units (1280 x 1068.23).
 * Copied from this.G in the "Planning Board" mockup, with the handoff 4.1 fixes
 * (undo button, colour pitch 136 at Paper+Color, check position).
 */

import { STEP_COUNT, COLORS, BUTTONS, DIRECTIONS, SPEEDS } from "../model";

export const CANVAS = { w: 1280, h: 1068.23 };
export const TOP_BAR_H = 56.99;

export const G = {
    BT: { x: 1185.65, y: 7.52, w: 19.6, h: 40.07 },
    GEAR: { x: 1231.02, y: 8.58, w: 34.31, h: 37.9 },
    UNDO: { x: 22, y: 9.5, w: 34.31, h: 37.9 },
    DIV_X: [348.53, 714.32],
    DIV_Y: 152,
    DIV_W: 27.68,
    DIV_H: 735.69,
    STEP_X: 75.15,
    STEP_Y0: 159.78,
    STEP_DY: 133.4,
    GO: { x: 61.34, y: 954.03, w: 179.53, h: 96.83 },
    STOP: { x: 255.7, y: 954.03, w: 100.33, h: 96.83 },
    ACTDIR_X: 421.31,
    ACTDIR_Y0: 151.76,
    ACTDIR_DY: 136.6,
    ACTSPD_X: 425.45,
    ACTSPD_DY: 109.6,
    ACT_GAP: 32.24,
    SENSE_X: 776.09,
    SENSE_SHIFT: 100,
    COLOR_Y0: 144.95,
    COLOR_DY: 117.81,
    COLOR_DX: 150,
    COLOR_DX_PAPER_COLOR: 136,
    SENSE_GAP1: 94.9,
    SENSE_GAP2: 97.85,
    WIDE_W: 248.1,
    WIDE_H: 123.87,
    SQ_W: 113.62,
    SQ_H: 97.23,
    HEADER_Y: 76,
    HEADER_H: 40,
    NUMBER_DX: -58,
    NUMBER_W: 40,
    CHECK: { x: 2, w: 22, h: 22 },
    VALUE_INSET: 13,
};

/** Square tile size in board units; the board stops shrinking when this is 48 px */
export const MIN_SCALE = 48 / G.SQ_W;

/** @returns {boolean} Whether the sensor-identity column is shown (shifts SENSE right) */
export const hasSensorIdentity = (level) => levelFor(level, "sensor-identity") !== "paper";

/**
 * @param {string|Object} level - One level for everything, or a per-key map
 *   ({ direction, speed, color, button, time, sensorIdentity, controls, default })
 * @param {string} cardType - Card type ("sensor-identity" reads the sensorIdentity key)
 * @returns {string} Level for that card type ("paper" when not given)
 */
export const levelFor = (level, cardType) => {
    if (!level || typeof level === "string") return level || "paper";
    const key = cardType === "sensor-identity" ? "sensorIdentity" : cardType;
    return level[key] || level.default || "paper";
};

/** @returns {{x:number, dx:number}} SENSE column left edge and column pitch */
export const senseColumn = (level) =>
    hasSensorIdentity(level)
        ? { x: G.SENSE_X + G.SENSE_SHIFT, dx: G.COLOR_DX_PAPER_COLOR }
        : { x: G.SENSE_X, dx: G.COLOR_DX };

/** @returns {number} Right edge of the SENSE column (three square tiles wide) */
export const senseRightEdge = (level) => {
    const { x, dx } = senseColumn(level);
    return x + 2 * dx + G.SQ_W;
};

/**
 * Extra board height for step counts above the paper board's six rows: steps 7-10
 * continue down the STEP column and Go/Stop and the dividers move down with them.
 * @param {number} count - Number of steps (app step count setting)
 * @returns {number} Extra height in board units (0 for six steps or fewer)
 */
export const extraHeight = (count = STEP_COUNT) => Math.max(0, count - STEP_COUNT) * G.STEP_DY;

/**
 * Go/Stop sit just below the last step: up for fewer than six steps, down for more.
 * @param {number} count - Number of steps
 * @returns {number} Offset from the six-step Go/Stop position, in board units
 */
export const goStopOffset = (count = STEP_COUNT) => (count - STEP_COUNT) * G.STEP_DY;

/** Leftward nudge (board units) that keeps Stop clear of the curved divider when Go/Stop sit beside it */
export const GO_STOP_NUDGE = 24;

/**
 * @param {number} count - Number of steps
 * @returns {number} Horizontal offset of Go/Stop: nudged left with fewer than six steps, else 0
 */
export const goStopShift = (count = STEP_COUNT) => (count < STEP_COUNT ? -GO_STOP_NUDGE : 0);

/** @returns {{index:number,x:number,y:number,w:number,h:number}} Rect of one step slot (any step count) */
export const slotRect = (index) => ({ index, x: G.STEP_X, y: G.STEP_Y0 + index * G.STEP_DY, w: G.WIDE_W, h: G.WIDE_H });

/** @returns {Array<{index:number,x:number,y:number,w:number,h:number}>} Step slot rects */
export const slotRects = (count = STEP_COUNT) =>
    Array.from({ length: Math.max(count, STEP_COUNT) }, (_, index) => ({
        index,
        x: G.STEP_X,
        y: G.STEP_Y0 + index * G.STEP_DY,
        w: G.WIDE_W,
        h: G.WIDE_H,
    }));

/** @returns {{x:number,y:number,w:number,h:number}} Value spot of a step slot: inset from the right edge, vertically centred (spec 3) */
export const valueSpotRect = (index) => {
    const s = slotRect(index);
    return { x: s.x + s.w - G.VALUE_INSET - G.SQ_W, y: s.y + (s.h - G.SQ_H) / 2, w: G.SQ_W, h: G.SQ_H };
};

/** @returns {{x:number,y:number,w:number,h:number}} Left-justified value card in a slot (spec 6a) */
export const leftValueRect = (index) => {
    const s = slotRect(index);
    return { x: s.x + G.VALUE_INSET, y: s.y + (s.h - G.SQ_H) / 2, w: G.SQ_W, h: G.SQ_H };
};

/** @returns {{index,part,x,y,w,h}} Rect of a drop target ({index, part:"slot"|"spot"}) */
export const targetRect = ({ index, part }) => ({
    index,
    part,
    ...(part === "spot" ? valueSpotRect(index) : (({ x, y, w, h }) => ({ x, y, w, h }))(slotRect(index))),
});

/** @returns {{x:number,y:number,w:number,h:number}} Check rect for a step row */
export const checkRect = (index) => ({
    x: G.CHECK.x,
    y: G.STEP_Y0 + index * G.STEP_DY + (G.WIDE_H - G.CHECK.h) / 2,
    w: G.CHECK.w,
    h: G.CHECK.h,
});

/**
 * Tray tile positions for a level; hidden trays are left out and the column closes up
 *
 * @param {string} level - Picture level
 * @param {Object} hidden - cardType -> bool
 * @returns {Array<{cardType,value,x,y,w,h,shape}>} Tiles, plus sensor-identity glyph
 *   positions as entries with cardType "sensor-identity"
 */
export const trayTiles = (level, hidden = {}) => {
    const tiles = [];
    const sq = (cardType, value, x, y) =>
        tiles.push({ cardType, value, x, y, w: G.SQ_W, h: G.SQ_H, shape: "square" });

    let ay = G.ACTDIR_Y0;
    if (!hidden.direction) {
        DIRECTIONS.forEach((value, i) =>
            tiles.push({
                cardType: "direction",
                value,
                x: G.ACTDIR_X,
                y: ay + i * G.ACTDIR_DY,
                w: G.WIDE_W,
                h: G.WIDE_H,
                shape: "wide",
            }),
        );
        ay += 2 * G.ACTDIR_DY + G.WIDE_H + G.ACT_GAP;
    }
    if (!hidden.speed) {
        SPEEDS.forEach((value, i) => sq("speed", value, G.ACTSPD_X, ay + i * G.ACTSPD_DY));
    }

    const { x: senseX, dx } = senseColumn(level);
    const identity = hasSensorIdentity(level);
    let sy = G.COLOR_Y0;
    if (!hidden.color) {
        COLORS.forEach((value, i) =>
            sq("color", value, senseX + (i % 3) * dx, sy + Math.floor(i / 3) * G.COLOR_DY),
        );
        if (identity) {
            const groupH = 2 * G.COLOR_DY + G.SQ_H;
            tiles.push({ cardType: "sensor-identity", value: "colorSensor", x: G.SENSE_X + 10, y: sy + (groupH - 85.52) / 2, w: 85.52, h: 85.52, shape: "bare" });
        }
        sy += 2 * G.COLOR_DY + G.SQ_H + G.SENSE_GAP1;
    }
    if (!hidden.button) {
        BUTTONS.forEach((value, i) => sq("button", value, senseX + i * dx, sy));
        if (identity) {
            tiles.push({ cardType: "sensor-identity", value: "buttonDevice", x: G.SENSE_X + 10, y: sy + (G.SQ_H - 76.42) / 2, w: 76.43, h: 76.42, shape: "bare" });
        }
        sy += G.SQ_H + G.SENSE_GAP2;
    }
    // Timer is a full-size thing card at the timer's position (spec 4)
    if (!hidden.time) tiles.push({ cardType: "time", value: "timer", x: senseX, y: sy, w: G.WIDE_W, h: G.WIDE_H, shape: "wide" });
    return tiles;
};

/** @returns {number} Centre x of the SENSE column (for its header) */
export const senseCenter = (level) => {
    const { x, dx } = senseColumn(level);
    return x + (2 * dx + G.SQ_W) / 2;
};
