import { progressForSlot } from "./usePaperRun";

jest.mock("../../features/bluetooth/context/BLEContext", () => ({ useBLE: () => ({}) }));
jest.mock("../../code-generation/codeGenerator", () => ({ generatePythonCode: () => "" }));

describe("progressForSlot", () => {
    const map = [0, 2, 5]; // slots for board steps 0, 2 and 5 (gaps are empty steps)

    test("nothing running", () => {
        expect(progressForSlot(map, null)).toEqual({ activeStepIndex: null, completedStepIndexes: [] });
    });

    test("first slot: no checks yet", () => {
        expect(progressForSlot(map, 0)).toEqual({ activeStepIndex: 0, completedStepIndexes: [] });
    });

    test("later slot maps to board step and checks earlier steps", () => {
        expect(progressForSlot(map, 2)).toEqual({ activeStepIndex: 5, completedStepIndexes: [0, 2] });
    });

    test("unknown slot", () => {
        expect(progressForSlot(map, 7).activeStepIndex).toBeNull();
    });
});
