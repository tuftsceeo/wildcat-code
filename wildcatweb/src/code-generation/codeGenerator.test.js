import { toSpikeColorConstant } from "./codeGenerator";

describe("toSpikeColorConstant", () => {
    test.each([
        ["red", "RED"],
        ["blue", "BLUE"],
        ["azure", "AZURE"],
        ["teal", "TURQUOISE"],
        ["unknown", "UNKNOWN"],
        ["pink", "MAGENTA"],
    ])("maps picker value %s to %s", (value, expected) => {
        expect(toSpikeColorConstant(value)).toBe(expected);
    });

    test("keeps aliases used by older saved programs", () => {
        expect(toSpikeColorConstant("turquoise")).toBe("TURQUOISE");
        expect(toSpikeColorConstant("gray")).toBe("UNKNOWN");
    });

    test("falls back to UNKNOWN for an unmapped value", () => {
        const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
        expect(toSpikeColorConstant("not-a-color")).toBe("UNKNOWN");
        expect(warn).toHaveBeenCalled();
        warn.mockRestore();
    });
});
