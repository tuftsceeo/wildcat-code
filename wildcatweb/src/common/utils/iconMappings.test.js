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
