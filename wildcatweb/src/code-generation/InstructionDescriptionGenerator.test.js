import { generateDescription } from "./InstructionDescriptionGenerator";

describe("descriptions for the new action steps", () => {
    test("Clockwise says clockwise whatever the speed sign", () => {
        const text = generateDescription({ type: "action", subtype: "cw", configuration: [{ port: "A", speed: -1000 }] }, "en", "intermediate", 1);
        expect(text).toBe("Motor A turns clockwise at fast speed.");
    });

    test("Counterclockwise for two motors", () => {
        const text = generateDescription(
            { type: "action", subtype: "ccw", configuration: [{ port: "A", speed: 330 }, { port: "B", speed: 660 }] },
            "en",
            "intermediate",
            1,
        );
        expect(text).toBe("Motor A turns counterclockwise at slow speed. Motor B turns counterclockwise at medium speed.");
    });

    test("Stop names only the stopped motors", () => {
        const text = generateDescription(
            { type: "action", subtype: "motorStop", configuration: [{ port: "A", stop: true }, { port: "B", stop: false }] },
            "en",
            "intermediate",
            1,
        );
        expect(text).toBe("Motor A stops turning.");
    });

    test("Hub light in English and Spanish", () => {
        const light = { type: "action", subtype: "lights", configuration: { color: "purple" } };
        expect(generateDescription(light, "en", "intermediate", 1)).toBe("The hub light turns purple.");
        expect(generateDescription(light, "es", "intermediate", 1)).toBe("La luz del hub se pone de color morado.");
        const off = { type: "action", subtype: "lights", configuration: { color: "off" } };
        expect(generateDescription(off, "en", "beginner", 1)).toBe("Hub light off");
    });

    test("Speed descriptions are unchanged", () => {
        const text = generateDescription({ type: "action", subtype: "motor", configuration: { port: "A", speed: 500 } }, "en", "intermediate", 1);
        expect(text).toBe("Motor A turns clockwise at medium speed.");
    });
});
