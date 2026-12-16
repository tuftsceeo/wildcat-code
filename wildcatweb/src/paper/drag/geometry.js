// Pure drag geometry helpers for paper mode. Board units: 1280 wide.

export const TAP_THRESHOLD_PX = 6;
export const SNAP_DISTANCE = 40;
export const BOARD_WIDTH = 1280;

export function isTap(dx, dy) {
    return Math.hypot(dx, dy) < TAP_THRESHOLD_PX;
}

export function distanceToRect(point, rect) {
    const cx = Math.max(rect.x, Math.min(point.x, rect.x + rect.w));
    const cy = Math.max(rect.y, Math.min(point.y, rect.y + rect.h));
    return Math.hypot(point.x - cx, point.y - cy);
}

export function nearestSlot(point, slots) {
    let best = null;
    let bestDist = Infinity;
    (slots || []).forEach((slot) => {
        const d = distanceToRect(point, slot);
        if (d > SNAP_DISTANCE) return;
        if (d < bestDist || (d === bestDist && slot.index < best)) {
            best = slot.index;
            bestDist = d;
        }
    });
    return best;
}

export function tileCentre(rect) {
    return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

export function clientToBoard(clientX, clientY, boardRect, scale) {
    const s = scale || 1;
    return {
        x: (clientX - boardRect.left) / s,
        y: (clientY - boardRect.top) / s,
    };
}

/**
 * Closest drop target to a point (spec 5: "near" is measured to the target's rect)
 *
 * @param {{x:number,y:number}} point - Centre of the dragged card
 * @param {Array<{index:number, part:string, x:number, y:number, w:number, h:number}>} targets
 * @returns {{index:number, part:string}|null} Closest target within SNAP_DISTANCE
 */
export function nearestTarget(point, targets) {
    let best = null;
    let bestDist = Infinity;
    (targets || []).forEach((t) => {
        const d = distanceToRect(point, t);
        if (d > SNAP_DISTANCE) return;
        if (d < bestDist || (d === bestDist && t.index < best.index)) {
            best = t;
            bestDist = d;
        }
    });
    return best ? { index: best.index, part: best.part } : null;
}
