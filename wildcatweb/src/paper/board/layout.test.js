import { slotRects, senseRightEdge, trayTiles, CANVAS } from "./layout";

describe("paper board layout", () => {
    it.each(["paper", "paper-color"])("keeps the SENSE column inside the board at %s", (level) => {
        expect(senseRightEdge(level)).toBeLessThanOrEqual(CANVAS.w);
        trayTiles(level).forEach((t) => expect(t.x + t.w).toBeLessThanOrEqual(CANVAS.w));
    });

    it("has six slot rects", () => {
        expect(slotRects()).toHaveLength(6);
    });
});
