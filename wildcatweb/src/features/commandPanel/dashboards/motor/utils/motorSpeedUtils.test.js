import {
    getSpeedDescription,
    sliderPositionToSpeed,
    speedToSliderPosition,
    validateSpeed,
} from "./motorSpeedUtils";

describe("motor speed utilities", () => {
    test("slider positions round-trip through speed", () => {
        for (let position = 0; position <= 6; position++) {
            expect(speedToSliderPosition(sliderPositionToSpeed(position))).toBe(position);
        }
    });

    test("describes direction from the sign of the speed", () => {
        expect(getSpeedDescription(500).direction).toBe("clockwise");
        expect(getSpeedDescription(-500).direction).toBe("countercw");
        expect(getSpeedDescription(0)).toEqual({ level: "stop", direction: "stop" });
    });

    test("describes speed levels", () => {
        expect(getSpeedDescription(330).level).toBe("slow");
        expect(getSpeedDescription(660).level).toBe("medium");
        expect(getSpeedDescription(1000).level).toBe("fast");
    });

    test("validateSpeed clamps and handles bad input", () => {
        expect(validateSpeed(5000)).toBe(1000);
        expect(validateSpeed(-5000)).toBe(-1000);
        expect(validateSpeed("abc")).toBe(0);
    });
});
