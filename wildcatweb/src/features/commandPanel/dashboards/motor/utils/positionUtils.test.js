import { toSignedPosition, toSpikePosition, formatPosition, priorPosition } from "./positionUtils";

describe("position angles", () => {
    test("snap to 45 and read -135 to 180", () => {
        expect(toSignedPosition(100)).toBe(90);
        expect(toSignedPosition(270)).toBe(-90);
        expect(toSignedPosition(-180)).toBe(180);
        expect(toSignedPosition(360)).toBe(0);
    });
    test("180 is sent to the hub as -180", () => {
        expect(toSpikePosition(180)).toBe(-180);
        expect(toSpikePosition(-45)).toBe(-45);
    });
    test("text", () => {
        expect(formatPosition(90)).toBe("+90°");
        expect(formatPosition(-45)).toBe("−45°");
        expect(formatPosition(0)).toBe("0°");
    });
});

describe("priorPosition", () => {
    const slots = [
        { type: "action", subtype: "position", configuration: [{ port: "A", position: 90 }] },
        { type: "action", subtype: "motor", configuration: [{ port: "A", speed: 500 }] },
        { type: "action", subtype: "position", configuration: [{ port: "B", position: -45 }] },
        { type: "action", subtype: "position", configuration: null },
    ];
    test("finds the latest earlier Position step for that motor", () => {
        expect(priorPosition(slots, 3, "A")).toBe(90);
        expect(priorPosition(slots, 3, "B")).toBe(-45);
        expect(priorPosition(slots, 2, "B")).toBe(null);
        expect(priorPosition(slots, 0, "A")).toBe(null);
    });
});
