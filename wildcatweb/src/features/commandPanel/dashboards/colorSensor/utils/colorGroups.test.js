import { getColorGroup, getDisplayColor, isMergedAway } from "./colorGroups";

const allOn = { blues: true, pinkRed: true, orangeYellow: true };
const allOff = { blues: false, pinkRed: false, orangeYellow: false };

test("a saved Teal step shows and runs as Blue when blues are merged", () => {
    expect(getDisplayColor("teal", allOn)).toBe("blue");
    expect(getColorGroup("teal", allOn)).toEqual(["blue", "azure", "teal"]);
    expect(getColorGroup("turquoise", allOn)).toEqual(["blue", "azure", "teal"]);
});

test("merges only hide the folded colors", () => {
    expect(isMergedAway("azure", allOn)).toBe(true);
    expect(isMergedAway("pink", allOn)).toBe(true);
    expect(isMergedAway("orange", allOn)).toBe(true);
    expect(isMergedAway("blue", allOn)).toBe(false);
    expect(isMergedAway("green", allOn)).toBe(false);
});

test("with merges off every color stands alone", () => {
    expect(getColorGroup("teal", allOff)).toEqual(["teal"]);
    expect(getDisplayColor("pink", allOff)).toBe("pink");
    expect(getColorGroup("red", undefined)).toEqual(["red"]);
});

test("each merge is independent", () => {
    const bluesOnly = { blues: true, pinkRed: false, orangeYellow: false };
    expect(getColorGroup("pink", bluesOnly)).toEqual(["pink"]);
    expect(getColorGroup("azure", bluesOnly)).toEqual(["blue", "azure", "teal"]);
});
