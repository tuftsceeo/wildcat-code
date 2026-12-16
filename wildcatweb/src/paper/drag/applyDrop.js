// Pure drop rules for paper mode (handoff 6.4 / 6.6, spec-card-families 5 and 6).
import { STEP_COUNT, stepFromTile, hasValueSpot, valueOf } from "../model";

const isMotor = (step) => !!step && step.kind === "motor";
const FAMILY_KEY = { color: "color", button: "button" };

/** Normalise a target: a bare index means the whole slot */
const toTarget = (target) => {
    if (target === null || target === undefined) return null;
    if (typeof target === "number") return { index: target, part: "slot" };
    return target;
};

/** Step with its value card taken out (spec 6a/6b), or null when the step goes */
const withoutValue = (step, opts) => {
    if (step.kind === "motor") return { ...step, speed: null };
    if (FAMILY_KEY[step.kind]) return opts.componentIcons ? { ...step, [FAMILY_KEY[step.kind]]: null } : null;
    return step;
};

/** A value card (speed/colour/button) dropped on a target */
const dropValue = (steps, cardType, value, t, opts) => {
    const target = steps[t.index];
    const next = steps.slice();
    if (cardType === "speed") {
        // Only into a direction card's value spot (spec 5)
        if (t.part !== "spot" || !isMotor(target) || !hasValueSpot(target, opts)) return null;
        next[t.index] = { ...target, speed: value };
        return next;
    }
    const key = FAMILY_KEY[cardType];
    if (!key) return null;
    if (!target) {
        if (t.part !== "slot") return null;
        next[t.index] = stepFromTile(cardType, value);
        return next;
    }
    if (target.kind !== cardType) return null; // other filled step refuses (6a, 6b)
    // ON: only the matching sensor's spot; OFF: the step itself
    if (opts.componentIcons && t.part !== "spot") return null;
    next[t.index] = { ...target, [key]: value };
    return next;
};

/**
 * @param {Array} steps - Current steps
 * @param {Object} source - {from:"tray", cardType, value} or
 *   {from:"slot", index, part:"card"|"value"} (part defaults to "card")
 * @param {Object|number|null} target - {index, part:"slot"|"spot"}, a slot index
 *   (whole slot), or null when released away from every target
 * @param {Object} [opts] - {componentIcons, hidden}
 * @returns {Array|null} New steps, or null when the drop is refused / changes nothing
 */
export function applyDrop(steps, source, target, opts = {}) {
    if (!source) return null;
    const t = toTarget(target);
    if (t && (t.index < 0 || t.index >= steps.length)) return null;
    const next = steps.slice();

    if (source.from === "slot") {
        const from = source.index;
        const step = steps[from];
        if (!step) return null;
        const vc = source.part === "value" ? valueOf(step) : null;
        if (vc) {
            // Dragging a value card out of a step
            if (t && t.index === from) return null;
            const cleared = steps.slice();
            cleared[from] = withoutValue(step, opts);
            if (!t) return cleared;
            return dropValue(cleared, vc.cardType, vc.value, t, opts);
        }
        if (!t) {
            next[from] = null; // dragged out: removed
            return next;
        }
        if (t.index === from) return null;
        next[from] = steps[t.index];
        next[t.index] = step;
        return next;
    }

    if (!t) return null;
    const target_ = steps[t.index];
    const { cardType, value } = source;

    if (cardType === "speed" || FAMILY_KEY[cardType]) return dropValue(steps, cardType, value, t, opts);
    if (cardType === "direction" && value !== "stop-motor") {
        next[t.index] = { kind: "motor", direction: value, speed: isMotor(target_) ? target_.speed : null };
        return next;
    }
    const step = stepFromTile(cardType, value);
    if (!step) return null;
    next[t.index] = step;
    return next;
}

/** @returns {boolean} Whether dropping source on target would be accepted */
export const acceptsDrop = (steps, source, target, opts) =>
    target !== null && target !== undefined && applyDrop(steps, source, target, opts) !== null;

/** The value card a source carries, or null for a thing card */
const carriedValue = (steps, source) => {
    if (source.from === "tray") {
        return source.cardType === "speed" || FAMILY_KEY[source.cardType] ? source : null;
    }
    return source.part === "value" ? valueOf(steps[source.index]) : null;
};

/**
 * Targets a source can be dropped on (spec 5, 6a, 6b). Value cards target the
 * value spots that accept them (and empty slots for colour/button); thing cards
 * target whole slots.
 *
 * @returns {Array<{index:number, part:"slot"|"spot"}>}
 */
export function validTargets(steps, source, opts = {}) {
    if (!source) return [];
    const carried = carriedValue(steps, source);
    const out = [];
    for (let index = 0; index < Math.min(steps.length, STEP_COUNT); index++) {
        if (source.from === "slot" && index === source.index) continue;
        const step = steps[index];
        const part = carried && step && hasValueSpot(step, opts) ? "spot" : "slot";
        if (acceptsDrop(steps, source, { index, part }, opts)) out.push({ index, part });
    }
    return out;
}
