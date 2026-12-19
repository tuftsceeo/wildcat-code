import { runPhaseFor, RUN_TAG, RUN_SPOKEN } from "./runPhase";

test("sensor steps wait for the child", () => {
    expect(runPhaseFor({ kind: "color", color: "red" })).toBe("waiting");
    expect(runPhaseFor({ kind: "button", button: "press" })).toBe("waiting");
});

test("motor, stop and timer steps play", () => {
    expect(runPhaseFor({ kind: "motor", direction: "forward", speed: "slow" })).toBe("playing");
    expect(runPhaseFor({ kind: "stop" })).toBe("playing");
    expect(runPhaseFor({ kind: "time", seconds: 2 })).toBe("playing");
});

test("no step, no phase", () => {
    expect(runPhaseFor(null)).toBeNull();
    expect(runPhaseFor(undefined)).toBeNull();
});

test("every phase has a tag and spoken words", () => {
    for (const phase of ["playing", "waiting"]) {
        expect(RUN_TAG[phase]).toBeTruthy();
        expect(RUN_SPOKEN[phase]).toBeTruthy();
    }
});
