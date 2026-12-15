import {
    getStepTypeState,
    publishStepTypeState,
    subscribeStepTypeState,
    requestStepType,
    onStepTypeRequest,
} from "./stepTypeChannel";

describe("stepTypeChannel", () => {
    afterEach(() => publishStepTypeState({ type: null, available: false }));

    it("starts with nothing chosen and the buttons not offered", () => {
        expect(getStepTypeState()).toEqual({ type: null, available: false });
    });

    it("tells listeners about changes, once per change", () => {
        const seen = [];
        const stop = subscribeStepTypeState((state) => seen.push(state));
        publishStepTypeState({ type: null, available: true });
        publishStepTypeState({ type: null, available: true });
        publishStepTypeState({ type: "action", available: true });
        stop();
        publishStepTypeState({ type: "input", available: true });
        expect(seen).toEqual([
            { type: null, available: true },
            { type: "action", available: true },
        ]);
        expect(getStepTypeState()).toEqual({ type: "input", available: true });
    });

    it("passes requests to the handler until it stops", () => {
        const asked = [];
        const stop = onStepTypeRequest((type) => asked.push(type));
        requestStepType("action");
        stop();
        requestStepType("input");
        expect(asked).toEqual(["action"]);
    });
});
