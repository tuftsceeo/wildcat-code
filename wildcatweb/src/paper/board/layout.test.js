import { slotRects, senseRightEdge, trayTiles, CANVAS, G, valueSpotRect, leftValueRect, targetRect } from "./layout";

describe("paper board layout", () => {
    it.each(["paper", "paper-color"])("keeps the SENSE column inside the board at %s", (level) => {
        expect(senseRightEdge(level)).toBeLessThanOrEqual(CANVAS.w);
        trayTiles(level).forEach((t) => expect(t.x + t.w).toBeLessThanOrEqual(CANVAS.w));
    });

    it("has six slot rects", () => {
        expect(slotRects()).toHaveLength(6);
    });

    it("places the value spot inset 13 from the right, vertically centred", () => {
        const s = slotRects()[2];
        const v = valueSpotRect(2);
        expect(v.w).toBe(113.62); expect(v.h).toBe(97.23);
        expect(v.x + v.w).toBeCloseTo(s.x + s.w - 13);
        expect(v.y + v.h / 2).toBeCloseTo(s.y + s.h / 2);
        const l = leftValueRect(2);
        expect(l.x).toBeCloseTo(s.x + 13); expect(l.y).toBeCloseTo(v.y);
    });

    it("target rects use the spot or the whole slot", () => {
        expect(targetRect({ index: 1, part: "spot" })).toEqual({ index: 1, part: "spot", ...valueSpotRect(1) });
        const { x, y, w, h } = slotRects()[1];
        expect(targetRect({ index: 1, part: "slot" })).toEqual({ index: 1, part: "slot", x, y, w, h });
    });

    it.each(["paper", "paper-color"])("timer is a full-size thing card in the SENSE column at %s", (level) => {
        const t = trayTiles(level).find((x) => x.cardType === "time");
        expect(t).toMatchObject({ w: G.WIDE_W, h: G.WIDE_H, shape: "wide" });
        const c = trayTiles(level).find((x) => x.cardType === "color");
        expect(t.x).toBe(c.x);
    });
});
