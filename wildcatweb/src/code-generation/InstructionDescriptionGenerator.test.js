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

describe("color words in Spanish and Unknown", () => {
    const light = (color) => ({ type: "action", subtype: "lights", configuration: { color } });
    const sensor = (color) => ({ type: "input", subtype: "color", configuration: { port: "D", color } });
    test("light colors read as nouns after 'de color', so masculine is correct", () => {
        expect(generateDescription(light("red"), "es", "icon_only", 1)).toBe("Luz de color rojo");
        expect(generateDescription(light("red"), "es", "beginner", 1)).toBe("Luz del hub de color rojo");
        expect(generateDescription(light("pink"), "es", "intermediate", 1)).toBe("La luz del hub se pone de color rosa.");
        expect(generateDescription(light("azure"), "es", "intermediate", 1)).toBe("La luz del hub se pone de color azul claro.");
    });
    test("Unknown reads as seeing nothing", () => {
        expect(generateDescription(sensor("unknown"), "en", "intermediate", 1)).toBe("Wait until Color Sensor D sees nothing.");
        expect(generateDescription(sensor("unknown"), "es", "intermediate", 1)).toBe("Esperar hasta que Sensor de Color D no vea nada.");
        expect(generateDescription(sensor("teal"), "en", "intermediate", 1)).toBe("Wait until Color Sensor D sees teal.");
    });
});

describe("Motor position descriptions (#38)", () => {
    const step = (configuration) => ({ type: "action", subtype: "position", configuration });
    test("one motor", () => {
        expect(generateDescription(step([{ port: "A", position: 90 }]), "en", "intermediate", 1)).toBe("Motor A turns to the +90° mark.");
        expect(generateDescription(step([{ port: "A", position: 0 }]), "en", "beginner", 1)).toBe("Motor A turns to 0°");
        expect(generateDescription(step([{ port: "A", position: -45 }]), "es", "intermediate", 1)).toBe("Motor A gira a la marca −45°.");
    });
    test("two motors", () => {
        expect(generateDescription(step([{ port: "A", position: 90 }, { port: "B", position: 180 }]), "en", "intermediate", 1)).toBe(
            "Motor A turns to the +90° mark. Motor B turns to the +180° mark.",
        );
    });
});

describe("Motor position descriptions follow the angle setting", () => {
    const step = (configuration) => ({ type: "action", subtype: "position", configuration });
    const as = (positionAngle) => ({ positionAngle });

    it("fractions: a fraction of a turn and a direction", () => {
        expect(generateDescription(step([{ port: "A", position: 90 }]), "en", "intermediate", 1, as("fraction"))).toBe(
            "Motor A turns to ¼ turn clockwise.",
        );
        expect(generateDescription(step([{ port: "A", position: -45 }]), "en", "beginner", 1, as("fraction"))).toBe(
            "Motor A turns to ⅛ counterclockwise",
        );
        expect(generateDescription(step([{ port: "A", position: 180 }]), "es", "intermediate", 1, as("fraction"))).toBe(
            "Motor A gira a ½ de vuelta en sentido horario.",
        );
        expect(generateDescription(step([{ port: "A", position: 0 }]), "en", "intermediate", 1, as("fraction"))).toBe(
            "Motor A turns to its 0 mark.",
        );
    });

    it("hidden: no number", () => {
        expect(generateDescription(step([{ port: "A", position: 90 }]), "en", "intermediate", 1, as("hidden"))).toBe(
            "Motor A turns to the chosen spot.",
        );
        expect(
            generateDescription(step([{ port: "A", position: 90 }, { port: "B", position: -90 }]), "en", "intermediate", 1, as("hidden")),
        ).not.toMatch(/\d/);
        expect(generateDescription(step([{ port: "A", position: 90 }]), "es", "intermediate", 1, as("hidden"))).toBe(
            "Motor A gira al lugar elegido.",
        );
    });

    it("degrees stays the default when no setting is passed", () => {
        expect(generateDescription(step([{ port: "A", position: 90 }]), "en", "intermediate", 1)).toBe("Motor A turns to the +90° mark.");
    });
});
