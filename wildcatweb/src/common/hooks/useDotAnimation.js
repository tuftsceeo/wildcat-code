/**
 * @file useDotAnimation.js
 * @description Micro-animation for the Wait dots (TimeDash and the auto-wait box).
 * The dots fill in one by one when they first show, + pops the new dot in,
 * and − shrinks the removed dot away. Plays once, never loops, and does
 * nothing while animations are off (see usePlayOnce).
 *
 * Returns { key, kind, leaving, delay }:
 *  - key: put it in each dot's React key so a new play restarts the animation
 *  - kind: "fill" | "add" | "remove" | null
 *  - leaving: true while the removed dot should still be drawn (after the last one)
 *  - delay(index): the fill delay in ms for a dot
 */
import { useEffect, useRef, useState } from "react";
import usePlayOnce from "./usePlayOnce";

/** Whole fill stays under 600 ms: up to 400 ms of stagger plus a 160 ms pop */
const FILL_STAGGER_TOTAL = 400;
const LEAVE_MS = 320;

const useDotAnimation = (count, active = true) => {
    const [key, play] = usePlayOnce();
    const [kind, setKind] = useState(null);
    const [leaving, setLeaving] = useState(false);
    const previous = useRef(count);
    const leaveTimer = useRef(null);

    // First view (mount, or the box opening): fill in one by one
    useEffect(() => {
        if (!active) return;
        previous.current = count;
        setKind("fill");
        play();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [active]);

    // One more or one fewer: pop in or shrink away
    useEffect(() => {
        const before = previous.current;
        previous.current = count;
        if (!active || before === count) return;
        const change = count - before;
        const next = change === 1 ? "add" : change === -1 ? "remove" : "fill";
        setKind(next);
        const played = play();
        clearTimeout(leaveTimer.current);
        if (played && next === "remove") {
            setLeaving(true);
            leaveTimer.current = setTimeout(() => setLeaving(false), LEAVE_MS);
        } else {
            setLeaving(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [count]);

    useEffect(() => () => clearTimeout(leaveTimer.current), []);

    const step = Math.min(50, FILL_STAGGER_TOTAL / Math.max(count, 1));
    const delay = (index) => Math.round(index * step);

    return { key, kind: key > 0 ? kind : null, leaving: key > 0 && leaving, delay };
};

export default useDotAnimation;
