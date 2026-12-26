import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  useDisplaySettings,
  DEFAULT_SETTINGS,
  normalizeHexColor,
} from "../hooks/useDisplaySettings";

// ─── Slider config ────────────────────────────────────────────────────────────
const SLIDER_GROUPS = [
  {
    label: "Score Sizes",
    icon: "🎯",
    sliders: [
      {
        key: "fontGameScore",
        label: "Game / Point Score",
        unit: "px",
        min: 60,
        max: 200,
        step: 1,
        hint: "The large score shown in the accent column",
      },
      {
        key: "fontSetScore",
        label: "Set Score",
        unit: "px",
        min: 40,
        max: 140,
        step: 1,
        hint: "Scores inside each SET column",
      },
    ],
  },
  {
    label: "Text Sizes",
    icon: "🔤",
    sliders: [
      {
        key: "fontPlayerName",
        label: "Player / Team Name",
        unit: "px",
        min: 20,
        max: 500,
        step: 1,
        hint: "Team name text in the player rows",
      },
      {
        key: "fontHeaderLabel",
        label: "Header Labels (PLAYERS / SET 1 / SCORE)",
        unit: "px",
        min: 16,
        max: 60,
        step: 1,
        hint: "Column heading text in the scoreboard header bar",
      },
      {
        key: "courtNameSize",
        label: "Court Name / Bottom Label",
        unit: "px",
        min: 10,
        max: 80,
        step: 1,
        hint: "Font size of the court name shown in the bottom centre of each scoreboard",
      },
    ],
  },
  {
    label: "Logo Sizes",
    icon: "🖼️",
    sliders: [
      {
        key: "logoHeaderH",
        label: "Side Logos Height (left & right)",
        unit: "px",
        min: 40,
        max: 1000,
        step: 5,
        hint: "Max-height of the left and right header logos",
      },
      {
        key: "logoCupH",
        label: "Center Cup Logo Height",
        unit: "px",
        min: 40,
        max: 1000,
        step: 5,
        hint: "Height of the center header title logo, including the score table title (for example KFC PADEL)",
      },
      {
        key: "logoTeamSize",
        label: "Team Logo Size (scoreboard & score table)",
        unit: "px",
        min: 30,
        max: 1000,
        step: 5,
        hint: "Width & height of team crests in the player rows",
      },
      {
        key: "sponsorH",
        label: "Sponsor Strip Height",
        unit: "px",
        min: 30,
        max: 300,
        step: 5,
        hint: "Height of the scrolling sponsor logo bar at the bottom",
      },
    ],
  },
  {
    label: "Spacing",
    icon: "📐",
    sliders: [
      {
        key: "marginHVw",
        label: "Horizontal Margin",
        unit: "vw",
        min: 0,
        max: 15,
        step: 0.5,
        hint: "Left/right space between scoreboard and screen edge",
      },
      {
        key: "marginTopVh",
        label: "Top Gap (below header)",
        unit: "vh",
        min: 0,
        max: 12,
        step: 0.5,
        hint: "Vertical gap between the header logos and the scoreboard",
      },
      {
        key: "headerPaddingVw",
        label: "Header Left/Right Spacing",
        unit: "vw",
        min: 0,
        max: 20,
        step: 0.5,
        hint: "Horizontal padding on the tournament header logo row (left & right logos)",
      },
      {
        key: "logoTopVh",
        label: "Space Above Logos",
        unit: "vh",
        min: 0,
        max: 12,
        step: 0.5,
        hint: "Space between the top of the screen and the header logos",
      },
    ],
  },
  {
    label: "Score Table",
    icon: "📋",
    sliders: [
      {
        key: "fontScoreTableCategory",
        label: "Category Title (Open)",
        unit: "px",
        min: 16,
        max: 96,
        step: 1,
        hint: "The title under the header logos, such as Open",
      },
      {
        key: "fontScoreTableHeader",
        label: "Table Header Text",
        unit: "px",
        min: 10,
        max: 48,
        step: 1,
        hint: "Group name and column labels (Team Name, W, L, D, PF, PA, PD)",
      },
      {
        key: "fontScoreTableTeam",
        label: "Team / Player Name",
        unit: "px",
        min: 14,
        max: 80,
        step: 1,
        hint: "Team name in each standings row",
      },
      {
        key: "fontScoreTableScore",
        label: "Score Numbers",
        unit: "px",
        min: 12,
        max: 72,
        step: 1,
        hint: "W, L, D, PF, PA and PD numbers",
      },
      {
        key: "fontScoreTableRank",
        label: "Rank Numbers (1, 2, 3, 4)",
        unit: "px",
        min: 10,
        max: 80,
        step: 1,
        hint: "The place number at the start of each standings row",
      },
    ],
  },
  {
    label: "Today's Matches",
    icon: "📅",
    sliders: [
      {
        key: "fontTodayTitle",
        label: "Happening Now Title",
        unit: "px",
        min: 16,
        max: 160,
        step: 1,
        hint: "The HAPPENING NOW banner on the today's matches screen",
      },
      {
        key: "fontTodayCourt",
        label: "Court Name",
        unit: "px",
        min: 16,
        max: 160,
        step: 1,
        hint: "Court 1, Court 2, Court 3 labels on the today's matches screen",
      },
      {
        key: "fontTodayBadge",
        label: "Current / Upcoming Label",
        unit: "px",
        min: 10,
        max: 80,
        step: 1,
        hint: "CURRENT and UPCOMING badges beside each match",
      },
      {
        key: "fontTodayTeam",
        label: "Team Names / VS",
        unit: "px",
        min: 12,
        max: 160,
        step: 1,
        hint: "Player names and the VS text inside each match card",
      },
    ],
  },
];

function shownSettingValue(key, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return value;
  if (
    key === "sponsorH" ||
    key === "courtNameSize" ||
    key === "fontSetScore" ||
    key === "logoTeamSize" ||
    key === "logoCupH"
  ) {
    return Math.round(value);
  }
  if (key === "headerPaddingVw" || key === "marginHVw") {
    return Math.round(value * 2) / 2;
  }
  return value;
}

// ─── Sponsor strip colour ─────────────────────────────────────────────────────
// Typed text stays local until it is a full colour code, so half-typed codes
// never reach the screen.
const SponsorColorCard = ({ value, onChange, disabled }) => {
  const [draft, setDraft] = useState(value || "");
  // Follow outside changes (reset, another device) but leave a code the user is still typing.
  useEffect(() => {
    setDraft((d) => (normalizeHexColor(d) === (value || "") ? d : value || ""));
  }, [value]);
  const typed = (text) => {
    setDraft(text);
    const color = normalizeHexColor(text);
    if (color) onChange(color);
    else if (text.trim() === "") onChange("");
  };
  const invalid = draft.trim() !== "" && !normalizeHexColor(draft);
  return (
    <div
      className="md:col-span-2 rounded-xl p-5"
      style={{ backgroundColor: "#161b22", border: "1px solid #30363d" }}
    >
      <h2 className="flex items-center gap-2 text-sm font-bold text-white mb-2 uppercase tracking-widest">
        <span>🎨</span>
        Sponsor Strip Color
      </h2>
      <p className="text-xs text-gray-500 mb-4 leading-relaxed">
        Background of the sponsor strip (the bands above and below the logos).
        Type a colour code such as #ffffff. Leave it empty to use the
        tournament theme colour.
      </p>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={normalizeHexColor(draft) || "#092619"}
          disabled={disabled}
          onChange={(e) => typed(e.target.value)}
          aria-label="Pick sponsor strip colour"
          className="w-10 h-10 rounded cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ border: "1px solid #30363d", backgroundColor: "#0d1117" }}
        />
        <input
          type="text"
          value={draft}
          disabled={disabled}
          placeholder="#ffffff"
          onChange={(e) => typed(e.target.value)}
          aria-label="Sponsor strip colour code"
          className="w-36 px-3 py-2 rounded-lg text-sm font-mono disabled:opacity-40"
          style={{
            backgroundColor: "#0d1117",
            color: "#e6edf3",
            border: `1px solid ${invalid ? "#f85149" : "#30363d"}`,
          }}
        />
        <button
          type="button"
          disabled={disabled || !value}
          onClick={() => typed("")}
          className="px-3 py-2 rounded-lg text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            backgroundColor: "#21262d",
            color: "#8b949e",
            border: "1px solid #30363d",
          }}
        >
          Use theme colour
        </button>
        {invalid && (
          <span className="text-xs" style={{ color: "#f85149" }}>
            Use a code like #ffffff
          </span>
        )}
      </div>
    </div>
  );
};

// ─── Single Slider Row ────────────────────────────────────────────────────────
const SliderRow = ({ config, value, onChange, disabled }) => {
  const pct = ((value - config.min) / (config.max - config.min)) * 100;

  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-semibold text-gray-200 leading-tight">
          {config.label}
        </label>
        <span
          className="ml-3 min-w-[4.5rem] text-right text-sm font-mono font-bold"
          style={{ color: "#aacb32" }}
        >
          {value}
          {config.unit}
        </span>
      </div>
      {config.hint && (
        <p className="text-xs text-gray-500 mb-2 leading-tight">
          {config.hint}
        </p>
      )}
      <div className="relative flex items-center">
        <input
          type="range"
          min={config.min}
          max={config.max}
          step={config.step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(to right, #aacb32 ${pct}%, #374151 ${pct}%)`,
            outline: "none",
          }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-gray-600 mt-1 px-0.5">
        <span>
          {config.min}
          {config.unit}
        </span>
        <span>
          {config.max}
          {config.unit}
        </span>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const DisplayMaster = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const displayId = searchParams.get("displayId");
  const targetPage = searchParams.get("targetPage") ?? "live-court";
  const tournamentId = searchParams.get("tournamentId") ?? "67";
  const courtId = searchParams.get("courtId") ?? "79";
  const tournamentIds = searchParams.get("tournamentIds") ?? "253,252,251,250";
  const groupDisplayTime = searchParams.get("groupDisplayTime") ?? "5";
  const refreshInterval = searchParams.get("refreshInterval") ?? "10";
  const masterTournamentId = searchParams.get("masterTournamentId") ?? "67";
  const scheduleCourtIds = searchParams.get("courtId") ?? "253,252,251,250";

  const [inputId, setInputId] = useState(displayId ?? "");
  const [copied, setCopied] = useState(false);

  const { settings, updateSetting, resetSettings, isConnected } =
    useDisplaySettings({ displayId, listenOnly: false });

  const slidersEnabled = Boolean(displayId);

  const handleSetDisplayId = (e) => {
    e.preventDefault();
    const trimmed = inputId.trim();
    if (!trimmed) return;
    const next = new URLSearchParams(searchParams);
    next.set("displayId", trimmed);
    setSearchParams(next);
  };

  const handleCopyUrl = async () => {
    if (!displayId) return;

    let url;
    if (targetPage === "score-table") {
      const params = new URLSearchParams({
        tournamentIds,
        groupDisplayTime,
        refreshInterval,
        displayId,
      });
      url = `${window.location.origin}/home/score-table?${params.toString()}`;
    } else if (targetPage === "multi-court-schedule") {
      const params = new URLSearchParams({
        masterTournamentId,
        courtId: scheduleCourtIds,
        displayId,
      });
      url = `${window.location.origin}/home/multi-court-schedule?${params.toString()}`;
    } else if (targetPage === "today-match") {
      const params = new URLSearchParams({
        tournamentId,
        displayId,
      });
      const themeId = searchParams.get("themeId");
      if (themeId) params.set("themeId", themeId);
      url = `${window.location.origin}/home/today-match?${params.toString()}`;
    } else {
      const params = new URLSearchParams({
        tournamentId,
        courtId,
        displayId,
      });
      url = `${window.location.origin}/home/live-court?${params.toString()}`;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: "#0f1117", color: "#e5e7eb" }}
    >
      {/* ── Top bar ── */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between px-6 py-3 border-b"
        style={{ backgroundColor: "#161b22", borderColor: "#30363d" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full"
            style={{
              backgroundColor: isConnected
                ? "#aacb32"
                : "#6b7280",
              animation: isConnected ? "pulse 2s infinite" : "none",
            }}
          />
          <h1 className="text-lg font-bold tracking-wide text-white">
            Display Master Control
          </h1>
          {displayId && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium font-mono"
              style={{ backgroundColor: "#21262d", color: "#8b949e" }}
            >
              {displayId}
            </span>
          )}
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{
              backgroundColor: isConnected ? "#1e2d0e" : "#2d1a1a",
              color: isConnected ? "#aacb32" : "#f85149",
            }}
          >
            {isConnected ? "CONNECTED" : "OFFLINE"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyUrl}
            disabled={!displayId}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: copied ? "#1a3a1a" : "#21262d",
              color: copied ? "#4ade80" : "#8b949e",
              border: "1px solid #30363d",
            }}
          >
            {copied ? "✓ Copied!" : "📋 Copy Display URL"}
          </button>
          <button
            onClick={resetSettings}
            disabled={!displayId}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: "#21262d",
              color: "#f85149",
              border: "1px solid #30363d",
            }}
          >
            ↺ Reset Defaults
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Display ID setup */}
        {!displayId ? (
          <div
            className="mb-6 px-4 py-5 rounded-lg"
            style={{ backgroundColor: "#161b22", border: "1px solid #30363d" }}
          >
            <h2 className="text-sm font-bold text-white mb-2">
              Connect to a Display Screen
            </h2>
            <p className="text-sm text-gray-400 mb-4 leading-relaxed">
              Enter the same Display ID shown on the TV screen. Each screen has
              its own ID (e.g.{" "}
              <code
                className="px-1 rounded text-xs"
                style={{ backgroundColor: "#21262d" }}
              >
                court-79
              </code>
              ,{" "}
              <code
                className="px-1 rounded text-xs"
                style={{ backgroundColor: "#21262d" }}
              >
                score-table-253-252-251-250
              </code>
              ,{" "}
              <code
                className="px-1 rounded text-xs"
                style={{ backgroundColor: "#21262d" }}
              >
                schedule-67-253-252-251-250
              </code>
              ). Only that screen will receive your changes.
            </p>
            <form onSubmit={handleSetDisplayId} className="flex gap-2">
              <input
                type="text"
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                placeholder="e.g. court-79"
                className="flex-1 px-3 py-2 rounded-lg text-sm font-mono"
                style={{
                  backgroundColor: "#0d1117",
                  border: "1px solid #30363d",
                  color: "#e5e7eb",
                }}
              />
              <button
                type="submit"
                disabled={!inputId.trim()}
                className="px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-40"
                style={{
                  backgroundColor: "#aacb32",
                  color: "#0f1117",
                }}
              >
                Connect
              </button>
            </form>
          </div>
        ) : (
          <div
            className="mb-6 px-4 py-3 rounded-lg text-sm leading-relaxed"
            style={{
              backgroundColor: "#161b22",
              border: "1px solid #30363d",
              color: "#8b949e",
            }}
          >
            Move any slider — changes appear{" "}
            <strong className="text-white">instantly</strong> on the TV display
            with ID{" "}
            <code
              className="px-1 rounded text-xs"
              style={{ backgroundColor: "#21262d" }}
            >
              {displayId}
            </code>
            . Open this page on your phone and the display on the TV — both sync
            via WebSocket. Works with live-court, score-table,
            multi-court-schedule, and today's matches. Logo sizes for that
            screen are the Logo Sizes sliders above. Use{" "}
            <strong className="text-white">Copy Display URL</strong> to share
            the TV link
            {targetPage !== "live-court" && (
              <>
                {" "}
                (target:{" "}
                <code
                  className="px-1 rounded text-xs"
                  style={{ backgroundColor: "#21262d" }}
                >
                  {targetPage}
                </code>
                )
              </>
            )}
            .
          </div>
        )}

        {/* Slider groups */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div
            className="md:col-span-2 rounded-xl p-5"
            style={{
              backgroundColor: "#161b22",
              border: "1px solid #30363d",
            }}
          >
            <h2 className="flex items-center gap-2 text-sm font-bold text-white mb-2 uppercase tracking-widest">
              <span>▭</span>
              Multi Court Live — 2 Cards
            </h2>
            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
              Side by side, or one above the other. This changes the live
              screen only when it is showing exactly 2 cards. Any other number
              of cards keeps the current layout.
            </p>
            <div className="flex gap-2">
              {[
                ["horizontal", "Horizontal"],
                ["vertical", "Vertical"],
              ].map(([value, label]) => {
                const selected = (settings.pairLayout ?? "horizontal") === value;
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={!slidersEnabled}
                    onClick={() => updateSetting("pairLayout", value)}
                    className="px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: selected ? "#1e2d0e" : "#21262d",
                      color: selected ? "#aacb32" : "#8b949e",
                      border: `1px solid ${selected ? "#aacb32" : "#30363d"}`,
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <div
            className="md:col-span-2 rounded-xl p-5"
            style={{
              backgroundColor: "#161b22",
              border: "1px solid #30363d",
            }}
          >
            <h2 className="flex items-center gap-2 text-sm font-bold text-white mb-2 uppercase tracking-widest">
              <span>🛡️</span>
              Team Logos
            </h2>
            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
              Show or hide the logo beside each team name. Each screen has its
              own switch. Size is the Team Logo Size slider under Logo Sizes.
            </p>
            {[
              ["teamLogosMultiLive", "Multi Court Live"],
              ["teamLogosScoreTable", "Score Table"],
            ].map(([key, screen]) => (
              <div key={key} className="flex items-center gap-2 mb-2">
                <span className="w-36 text-sm font-semibold text-gray-200">
                  {screen}
                </span>
                {[
                  ["show", "Show"],
                  ["hide", "Hide"],
                ].map(([value, label]) => {
                  const selected = settings[key] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={!slidersEnabled}
                      aria-pressed={selected}
                      onClick={() => updateSetting(key, value)}
                      className="px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: selected ? "#1e2d0e" : "#21262d",
                        color: selected ? "#aacb32" : "#8b949e",
                        border: `1px solid ${selected ? "#aacb32" : "#30363d"}`,
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <SponsorColorCard
            value={settings.sponsorBarColor}
            disabled={!slidersEnabled}
            onChange={(color) => updateSetting("sponsorBarColor", color)}
          />
          {SLIDER_GROUPS.map((group) => (
            <div
              key={group.label}
              className="rounded-xl p-5"
              style={{
                backgroundColor: "#161b22",
                border: "1px solid #30363d",
              }}
            >
              <h2 className="flex items-center gap-2 text-sm font-bold text-white mb-4 uppercase tracking-widest">
                <span>{group.icon}</span>
                {group.label}
              </h2>
              {group.sliders.map((cfg) => (
                <SliderRow
                  key={cfg.key}
                  config={cfg}
                  value={shownSettingValue(cfg.key, settings[cfg.key])}
                  disabled={!slidersEnabled}
                  onChange={(val) => updateSetting(cfg.key, val)}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Current values summary */}
        {displayId && (
          <div
            className="mt-6 rounded-xl p-5"
            style={{ backgroundColor: "#161b22", border: "1px solid #30363d" }}
          >
            <h2 className="text-sm font-bold text-white mb-3 uppercase tracking-widest">
              Current Values
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {Object.entries(settings).map(([key, val]) => {
                if (typeof val !== "number") return null;
                const allSliders = SLIDER_GROUPS.flatMap((g) => g.sliders);
                const cfg = allSliders.find((s) => s.key === key);
                const shown = shownSettingValue(key, val);
                const isDefault = DEFAULT_SETTINGS[key] === shown;
                return (
                  <div
                    key={key}
                    className="rounded-lg p-2 text-center"
                    style={{
                      backgroundColor: isDefault ? "#0d1117" : "#1a2a0a",
                      border: `1px solid ${isDefault ? "#21262d" : "#aacb32"}`,
                    }}
                  >
                    <div className="text-[9px] text-gray-500 leading-none mb-1 truncate">
                      {cfg?.label?.split(" ").slice(0, 2).join(" ") ?? key}
                    </div>
                    <div
                      className="text-sm font-bold font-mono"
                      style={{
                        color: isDefault
                          ? "#8b949e"
                          : "#aacb32",
                      }}
                    >
                      {shown}
                      {cfg?.unit ?? ""}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Range input thumb style */}
      <style>{`
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #aacb32;
          cursor: pointer;
          border: 2px solid #0f1117;
          box-shadow: 0 0 4px rgba(170,203,50,0.5);
        }
        input[type='range']::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #aacb32;
          cursor: pointer;
          border: 2px solid #0f1117;
        }
      `}</style>
    </div>
  );
};

export default DisplayMaster;
