import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  mergeSettings,
  normalizeHexColor,
  packScoreTableSizes,
} from "../useDisplaySettings";

describe("sponsor strip colour setting", () => {
  it("keeps team logo size an integer and colour empty by default", () => {
    const packed = packScoreTableSizes({ ...DEFAULT_SETTINGS });
    expect(packed.logoTeamSize).toBe(DEFAULT_SETTINGS.logoTeamSize);
    expect(mergeSettings(packed).sponsorBarColor).toBe("");
  });

  it("survives a socket payload that only keeps the original numbers", () => {
    for (const color of ["#ffffff", "#000000", "#092619", "#ffcc00"]) {
      const packed = packScoreTableSizes({
        ...DEFAULT_SETTINGS,
        logoTeamSize: 1000,
        sponsorBarColor: color,
        fontScoreTableCategory: 40,
        pairLayout: "vertical",
      });
      const { sponsorBarColor, ...numbersOnly } = packed;
      const fromSocket = mergeSettings(numbersOnly);
      expect(fromSocket.sponsorBarColor).toBe(color);
      expect(Math.round(fromSocket.logoTeamSize)).toBe(1000);
      expect(fromSocket.fontScoreTableCategory).toBe(40);
      expect(fromSocket.pairLayout).toBe("vertical");
    }
  });

  it("clears back to the theme colour", () => {
    const set = packScoreTableSizes({ ...DEFAULT_SETTINGS, sponsorBarColor: "#fff" });
    const cleared = packScoreTableSizes({ ...mergeSettings(set), sponsorBarColor: "" });
    expect(cleared.logoTeamSize).toBe(DEFAULT_SETTINGS.logoTeamSize);
    expect(mergeSettings(cleared).sponsorBarColor).toBe("");
  });

  it("normalises colour codes", () => {
    expect(normalizeHexColor("FFF")).toBe("#ffffff");
    expect(normalizeHexColor(" #AbCdEf ")).toBe("#abcdef");
    expect(normalizeHexColor("#ff")).toBe("");
    expect(normalizeHexColor("red")).toBe("");
  });
});
