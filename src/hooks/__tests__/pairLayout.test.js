import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  mergeSettings,
  packScoreTableSizes,
} from "../useDisplaySettings";

describe("multi-court 2-card layout setting", () => {
  it("stays horizontal and keeps set-score size as an integer by default", () => {
    const packed = packScoreTableSizes({ ...DEFAULT_SETTINGS });
    const merged = mergeSettings({ fontSetScore: packed.fontSetScore });

    expect(packed.fontSetScore).toBe(DEFAULT_SETTINGS.fontSetScore);
    expect(merged.pairLayout).toBe("horizontal");
    expect(Math.round(merged.fontSetScore)).toBe(DEFAULT_SETTINGS.fontSetScore);
  });

  it("survives a socket payload that only keeps the original set-score number", () => {
    const packed = packScoreTableSizes({
      ...DEFAULT_SETTINGS,
      fontSetScore: 96,
      pairLayout: "vertical",
      fontScoreTableCategory: 40,
    });
    const fromSocket = mergeSettings({
      fontSetScore: packed.fontSetScore,
      sponsorH: packed.sponsorH,
    });

    expect(fromSocket.pairLayout).toBe("vertical");
    expect(Math.round(fromSocket.fontSetScore)).toBe(96);
    expect(fromSocket.fontScoreTableCategory).toBe(40);
  });

  it("clears the vertical flag without changing other packed sizes", () => {
    const vertical = packScoreTableSizes({
      ...DEFAULT_SETTINGS,
      pairLayout: "vertical",
      fontTodayTeam: 30,
    });
    const horizontal = packScoreTableSizes({
      ...mergeSettings(vertical),
      pairLayout: "horizontal",
    });
    const merged = mergeSettings({
      fontSetScore: horizontal.fontSetScore,
      courtNameSize: horizontal.courtNameSize,
    });

    expect(merged.pairLayout).toBe("horizontal");
    expect(merged.fontSetScore).toBe(DEFAULT_SETTINGS.fontSetScore);
    expect(merged.fontTodayTeam).toBe(30);
  });
});
