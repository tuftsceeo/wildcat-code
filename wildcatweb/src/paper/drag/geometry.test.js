import {
    TAP_THRESHOLD_PX, SNAP_DISTANCE, isTap, distanceToRect,
    nearestSlot, nearestTarget, tileCentre, clientToBoard,
} from "./geometry";

const r = { x: 0, y: 0, w: 100, h: 50 };

test("constants", () => {
    expect(TAP_THRESHOLD_PX).toBe(6);
    expect(SNAP_DISTANCE).toBe(40);
});

test("isTap thresholds", () => {
    expect(isTap(0, 0)).toBe(true);
    expect(isTap(5, 0)).toBe(true);
    expect(isTap(3, 4)).toBe(true);
    expect(isTap(6, 0)).toBe(false);
    expect(isTap(7, 0)).toBe(false);
    expect(isTap(0, -6)).toBe(false);
});

test("distanceToRect", () => {
    expect(distanceToRect({ x: 50, y: 25 }, r)).toBe(0);
    expect(distanceToRect({ x: 100, y: 50 }, r)).toBe(0);
    expect(distanceToRect({ x: 140, y: 25 }, r)).toBe(40);
    expect(distanceToRect({ x: 103, y: 54 }, r)).toBe(5);
    expect(distanceToRect({ x: 50, y: -10 }, r)).toBe(10);
});

test("nearestSlot", () => {
    const slots = [
        { index: 0, x: 0, y: 0, w: 100, h: 50 },
        { index: 1, x: 200, y: 0, w: 100, h: 50 },
    ];
    expect(nearestSlot({ x: 50, y: 25 }, slots)).toBe(0);
    expect(nearestSlot({ x: 140, y: 25 }, slots)).toBe(0);
    expect(nearestSlot({ x: 141, y: 300 }, slots)).toBe(null);
    expect(nearestSlot({ x: 141, y: 25 }, [slots[0]])).toBe(null);
    expect(nearestSlot({ x: 170, y: 25 }, slots)).toBe(1);
    const close = [
        { index: 1, x: 160, y: 0, w: 100, h: 50 },
        { index: 0, x: 0, y: 0, w: 100, h: 50 },
    ];
    expect(nearestSlot({ x: 125, y: 25 }, close)).toBe(0);
    expect(nearestSlot({ x: 135, y: 25 }, close)).toBe(1);
    expect(nearestSlot({ x: 130, y: 25 }, close)).toBe(0);
    expect(nearestSlot({ x: 0, y: 0 }, [])).toBe(null);
});

test("tileCentre", () => {
    expect(tileCentre({ x: 10, y: 20, w: 100, h: 50 })).toEqual({ x: 60, y: 45 });
});

test("clientToBoard", () => {
    const board = { left: 100, top: 50, width: 640, height: 400 };
    expect(clientToBoard(420, 150, board, 0.5)).toEqual({ x: 640, y: 200 });
    expect(clientToBoard(100, 50, board, 1)).toEqual({ x: 0, y: 0 });
});

test("nearestTarget picks the single closest target rect within 40", () => {
    const ts = [
        { index: 0, part: "slot", x: 0, y: 0, w: 100, h: 50 },
        { index: 1, part: "spot", x: 200, y: 0, w: 50, h: 50 },
    ];
    expect(nearestTarget({ x: 50, y: 25 }, ts)).toEqual({ index: 0, part: "slot" });
    expect(nearestTarget({ x: 165, y: 25 }, ts)).toEqual({ index: 1, part: "spot" });
    expect(nearestTarget({ x: 140, y: 25 }, [ts[0], { ...ts[1], x: 180 }])).toEqual({ index: 0, part: "slot" });
    expect(nearestTarget({ x: 300, y: 25 }, ts)).toBeNull();
    expect(nearestTarget({ x: 0, y: 0 }, [])).toBeNull();
});
