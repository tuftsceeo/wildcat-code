import { DEFAULT_PAPER_OPTIONS, normalizePaperOptions } from "./paperOptions";

test("missing or bad input gives the defaults", () => {
    expect(normalizePaperOptions(undefined)).toEqual(DEFAULT_PAPER_OPTIONS);
    expect(normalizePaperOptions("x")).toEqual(DEFAULT_PAPER_OPTIONS);
    expect(DEFAULT_PAPER_OPTIONS.componentIcons).toBe(false);
});

test("keeps valid values, drops unknown ones and sensorIdentity", () => {
    const n = normalizePaperOptions({
        levels: { speed: "paper-color", color: "photo", sensorIdentity: "paper-color" },
        hidden: { time: true, button: "yes", extra: true },
        componentIcons: true,
    });
    expect(n.levels.speed).toBe("paper-color");
    expect(n.levels.color).toBe("paper");
    expect(n.levels.sensorIdentity).toBeUndefined();
    expect(n.hidden).toEqual({ direction: false, speed: false, color: false, button: false, time: true });
    expect(n.componentIcons).toBe(true);
});
