import { segmentDescriptionText } from "./iconMappings";

const icons = (text) => segmentDescriptionText(text).filter((s) => s.iconType).map((s) => s.iconType);

describe("hub light icons", () => {
    test("a light color shows the bulb and the color", () => {
        expect(icons("Light red")).toEqual(["light", "red"]);
    });
    test("Off shows only the crossed-out bulb", () => {
        expect(icons("Light off")).toEqual(["off"]);
        expect(icons("Luz apagada")).toEqual(["off"]);
        expect(icons("The hub light turns off.")).toEqual(["light", "off"]);
    });
    test("light blue is still a color, not a bulb", () => {
        expect(icons("Color Sensor D light blue")).toEqual(["D", "lightblue"]);
    });
});

describe("Spanish color dots", () => {
    test("each Spanish color word gets its dot", () => {
        expect(icons("rojo verde azul amarillo blanco negro rosa naranja morado turquesa")).toEqual([
            "red", "green", "blue", "yellow", "white", "black", "pink", "orange", "purple", "teal",
        ]);
    });
    test("azul claro is one light blue dot", () => {
        expect(icons("Esperar hasta que Sensor de Color D vea azul claro.")).toEqual(["wait", "D", "lightblue"]);
    });
    test("hub light description in Spanish", () => {
        expect(icons("La luz del hub se pone de color rojo.")).toEqual(["light", "red"]);
    });
});

describe("seeing nothing", () => {
    test("nothing / nada show the unknown dot", () => {
        expect(icons("Wait until Color Sensor D sees nothing.")).toEqual(["wait", "D", "unknown"]);
        expect(icons("Esperar hasta que Sensor de Color D no vea nada.")).toEqual(["wait", "D", "unknown"]);
    });
});

describe("position icons", () => {
    test("angle shows as a number and the mark as a crosshair", () => {
        expect(icons("Motor A turns to the +90° mark.")).toEqual(["A", "number", "position"]);
        expect(icons("Motor A posición −45°")).toEqual(["A", "position", "number"]);
        expect(icons("Motor A position ¼ clockwise")).toEqual(["A", "position", "number", "clockwise"]);
    });
});
