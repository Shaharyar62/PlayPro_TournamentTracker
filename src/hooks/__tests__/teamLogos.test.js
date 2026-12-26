import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  mergeSettings,
  packScoreTableSizes,
} from "../useDisplaySettings";

describe("team logo show/hide switches", () => {
  it("keeps both screens as before and cup height an integer by default", () => {
    const packed = packScoreTableSizes({ ...DEFAULT_SETTINGS });
    const merged = mergeSettings({ logoCupH: packed.logoCupH });

    expect(packed.logoCupH).toBe(DEFAULT_SETTINGS.logoCupH);
    expect(merged.teamLogosMultiLive).toBe("show");
    expect(merged.teamLogosScoreTable).toBe("hide");
  });

  it("carries each switch on its own through a socket payload of original numbers", () => {
    for (const multi of ["show", "hide"]) {
      for (const table of ["show", "hide"]) {
        const packed = packScoreTableSizes({
          ...DEFAULT_SETTINGS,
          logoCupH: 275,
          teamLogosMultiLive: multi,
          teamLogosScoreTable: table,
        });
        const fromSocket = mergeSettings({ logoCupH: packed.logoCupH });

        expect(fromSocket.teamLogosMultiLive).toBe(multi);
        expect(fromSocket.teamLogosScoreTable).toBe(table);
        expect(Math.round(fromSocket.logoCupH)).toBe(275);
      }
    }
  });

  it("keeps the switches when the cup height slider moves, and other packed settings", () => {
    const on = packScoreTableSizes({
      ...DEFAULT_SETTINGS,
      teamLogosScoreTable: "show",
      pairLayout: "vertical",
      sponsorBarColor: "#ffffff",
    });
    const moved = packScoreTableSizes({ ...mergeSettings(on), logoCupH: 300 });
    const merged = mergeSettings(moved);

    expect(merged.teamLogosScoreTable).toBe("show");
    expect(merged.teamLogosMultiLive).toBe("show");
    expect(Math.round(merged.logoCupH)).toBe(300);
    expect(merged.pairLayout).toBe("vertical");
    expect(merged.sponsorBarColor).toBe("#ffffff");
  });
});
