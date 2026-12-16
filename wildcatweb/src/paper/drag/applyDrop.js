// Pure drop rules for paper mode (handoff 6.4 / 6.6).
import { stepFromTile } from "../model";

const isMotor = (step) => !!step && step.kind === "motor";

/**
 * @param {Array} steps - Current steps
 * @param {Object} source - {from:"tray", cardType, value} or {from:"slot", index}
 * @param {number|null} targetIndex - Slot index, or null when released away from every slot
 * @returns {Array|null} New steps, or null when the drop is refused / changes nothing
 */
export function applyDrop(steps, source, targetIndex) {
    if (!source) return null;
    const next = steps.slice();

    if (source.from === "slot") {
        const from = source.index;
        if (targetIndex === null || targetIndex === undefined) {
            next[from] = null; // dragged out: removed
            return next;
        }
        if (targetIndex === from) return null;
        next[from] = steps[targetIndex];
        next[targetIndex] = steps[from];
        return next;
    }

    if (targetIndex === null || targetIndex === undefined) return null;
    const target = steps[targetIndex];
    const { cardType, value } = source;

    if (cardType === "speed") {
        if (!isMotor(target)) return null;
        next[targetIndex] = { ...target, speed: value };
        return next;
    }
    if (cardType === "direction" && value !== "stop-motor") {
        next[targetIndex] = { kind: "motor", direction: value, speed: isMotor(target) ? target.speed : null };
        return next;
    }
    const step = stepFromTile(cardType, value);
    if (!step) return null;
    next[targetIndex] = step;
    return next;
}

/** @returns {boolean} Whether dropping source on targetIndex would be accepted */
export const acceptsDrop = (steps, source, targetIndex) =>
    targetIndex !== null && applyDrop(steps, source, targetIndex) !== null;
