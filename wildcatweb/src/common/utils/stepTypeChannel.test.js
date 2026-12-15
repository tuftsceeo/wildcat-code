import {
    getStepTypeState,
    publishStepTypeState,
    subscribeStepTypeState,
    requestStepType,
    onStepTypeRequest,
} from "./stepTypeChannel";

describe("stepTypeChannel", () => {
    afterEach(() => publishStepTypeState({ type: null, available: false }));

    const empty = { type: null, subtype: null, subtypeName: null, available: false };

    it("starts with nothing chosen and the buttons not offered", () => {
        expect(getStepTypeState()).toEqual(empty);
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
            { ...empty, available: true },
            { ...empty, type: "action", available: true },
        ]);
        expect(getStepTypeState()).toEqual({ ...empty, type: "input", available: true });
    });

    it("carries the chosen subtype and its name", () => {
        const seen = [];
        const stop = subscribeStepTypeState((state) => seen.push(state));
        publishStepTypeState({ type: "input", available: true });
        publishStepTypeState({ type: "input", subtype: "button", subtypeName: "Button", available: true });
        publishStepTypeState({ type: "input", subtype: "button", subtypeName: "Button", available: true });
        publishStepTypeState({ type: "action", available: true });
        stop();
        expect(seen).toEqual([
            { ...empty, type: "input", available: true },
            { type: "input", subtype: "button", subtypeName: "Button", available: true },
            { ...empty, type: "action", available: true },
        ]);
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
