import { useState, useEffect, useRef, useCallback } from "react";
import socketMatchService from "../umpireScoring/services/socketMatchService.js";

export const DEFAULT_SETTINGS = {
  fontGameScore: 130, // px  --font-game-score-lg
  fontSetScore: 80, // px  --font-score
  fontPlayerName: 36, // px  --display-player-name-size
  fontHeaderLabel: 35, // px  --font-3xl
  logoHeaderH: 100, // px  --display-logo-header-h
  logoCupH: 120, // px  --display-logo-cup-h
  logoTeamSize: 70, // px  --display-logo-team-size
  marginHVw: 5, // vw  --display-margin-h
  marginTopVh: 3, // vh  --display-margin-top
  logoTopVh: 0, // vh  --display-logo-top (space above header logos)
  courtNameSize: 20, // px  --display-court-name-size
  sponsorH: 80, // px  --display-sponsor-h
  headerPaddingVw: 5, // vw  --display-header-padding-h
  // Score table only — live scoreboards do not read these
  fontScoreTableCategory: 36, // px  --display-score-table-category ("Open")
  fontScoreTableHeader: 18, // px  --display-score-table-header (Group / column labels)
  fontScoreTableTeam: 35, // px  --display-score-table-team
  fontScoreTableScore: 36, // px  --display-score-table-score
  fontScoreTableRank: 16, // px  --display-score-table-rank (1, 2, 3, 4)
  // Today's Matches screen only — other scoreboards do not read these
  fontTodayTitle: 36, // px  --display-today-title ("HAPPENING NOW")
  fontTodayCourt: 36, // px  --display-today-court
  fontTodayBadge: 18, // px  --display-today-badge (CURRENT / UPCOMING)
  fontTodayTeam: 24, // px  --display-today-team (team names and VS)
  // Multi-court live, exactly 2 cards. Other card counts ignore this.
  pairLayout: "horizontal",
  // Sponsor strip background. "" keeps the tournament theme colour.
  sponsorBarColor: "",
  // Team logos per screen. These defaults are how the screens behaved before the switches existed.
  teamLogosMultiLive: "show",
  teamLogosScoreTable: "hide",
};

export function mergeSettings(settings) {
  const merged = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  const unpacked = unpackScoreTableSizes(merged.sponsorH);
  if (unpacked) {
    merged.fontScoreTableCategory = unpacked.fontScoreTableCategory;
    merged.fontScoreTableHeader = unpacked.fontScoreTableHeader;
    merged.fontScoreTableTeam = unpacked.fontScoreTableTeam;
    merged.fontScoreTableScore = unpacked.fontScoreTableScore;
  }
  const rank = unpackScoreTableRank(merged.headerPaddingVw);
  if (rank) merged.fontScoreTableRank = rank;
  const logoTop = unpackLogoTop(merged.marginHVw);
  if (logoTop) merged.logoTopVh = logoTop;
  const today = unpackTodayMatchSizes(merged.courtNameSize);
  if (today) {
    merged.fontTodayTitle = today.fontTodayTitle;
    merged.fontTodayCourt = today.fontTodayCourt;
    merged.fontTodayBadge = today.fontTodayBadge;
    merged.fontTodayTeam = today.fontTodayTeam;
  }
  merged.pairLayout = unpackPairLayout(merged.fontSetScore);
  merged.sponsorBarColor = unpackSponsorColor(merged.logoTeamSize);
  Object.assign(merged, unpackTeamLogos(merged.logoCupH));
  return merged;
}

/** "#abc", "abc", "#AABBCC" -> "#aabbcc"; anything else -> "" */
export function normalizeHexColor(value) {
  let hex = String(value ?? "").trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(hex)) hex = hex.replace(/./g, (c) => c + c);
  return /^[0-9a-f]{6}$/i.test(hex) ? "#" + hex.toLowerCase() : "";
}

// Sponsor strip colour rides as (rgb + 1) / 1e8 on team logo size.
// 70.16777216px still renders as 70px. An integer means "theme colour".
function unpackSponsorColor(logoTeamSize) {
  if (typeof logoTeamSize !== "number" || !Number.isFinite(logoTeamSize)) {
    return "";
  }
  const code = Math.round((logoTeamSize - Math.round(logoTeamSize)) * 1e8);
  if (code <= 0 || code > 0x1000000) return "";
  return "#" + (code - 1).toString(16).padStart(6, "0");
}

function packSponsorColor(settings) {
  const next = { ...settings };
  const base = Math.round(next.logoTeamSize);
  const color = normalizeHexColor(next.sponsorBarColor);
  next.logoTeamSize = color
    ? base + (parseInt(color.slice(1), 16) + 1) / 1e8
    : base;
  return next;
}

// Team logo switches ride as thousandths on cup logo height (275.002px still
// renders as 275px): +0.001 hides them on multi-court live, +0.002 shows them
// on the score table. An integer keeps both screens as they always were.
function unpackTeamLogos(logoCupH) {
  const ok = typeof logoCupH === "number" && Number.isFinite(logoCupH);
  const code = ok ? Math.round((logoCupH - Math.round(logoCupH)) * 1000) : 0;
  return {
    teamLogosMultiLive: code === 1 || code === 3 ? "hide" : "show",
    teamLogosScoreTable: code === 2 || code === 3 ? "show" : "hide",
  };
}

function packTeamLogos(settings) {
  const next = { ...settings };
  const code =
    (next.teamLogosMultiLive === "hide" ? 1 : 0) +
    (next.teamLogosScoreTable === "show" ? 2 : 0);
  next.logoCupH = Math.round(next.logoCupH) + code / 1000;
  return next;
}

// Vertical stack rides as +0.001 on set-score size. 80.001px still renders
// as 80px. An integer means horizontal, which is the existing 2-card layout.
function unpackPairLayout(fontSetScore) {
  if (typeof fontSetScore !== "number" || !Number.isFinite(fontSetScore)) {
    return "horizontal";
  }
  const flag = Math.round((fontSetScore - Math.round(fontSetScore)) * 1000);
  return flag === 1 ? "vertical" : "horizontal";
}

function packPairLayout(settings) {
  const next = { ...settings };
  const base = Math.round(next.fontSetScore);
  next.fontSetScore = next.pairLayout === "vertical" ? base + 0.001 : base;
  return next;
}

function nearestHalf(value) {
  return Math.round(value * 2) / 2;
}

// Rank size rides in the extra decimals of header padding (5.00028vw still
// lays out as 5vw). 0 means the rank was never set, so keep the default.
function unpackScoreTableRank(headerPaddingVw) {
  if (typeof headerPaddingVw !== "number" || !Number.isFinite(headerPaddingVw)) {
    return null;
  }
  const padding = nearestHalf(headerPaddingVw);
  const rank = Math.round((headerPaddingVw - padding) * 100000);
  if (rank <= 0 || rank > 999) return null;
  return rank;
}

// The settings socket only keeps the original numeric fields, so score-table
// sizes travel in the fractional part of sponsor height. 80.036018035036px
// still renders as 80px. An integer sponsor height means "use defaults".
function unpackScoreTableSizes(sponsorH) {
  if (typeof sponsorH !== "number" || !Number.isFinite(sponsorH)) return null;
  const micro = Math.round((sponsorH - Math.round(sponsorH)) * 1e12);
  if (micro <= 0) return null;
  return {
    fontScoreTableCategory: Math.floor(micro / 1e9),
    fontScoreTableHeader: Math.floor((micro % 1e9) / 1e6),
    fontScoreTableTeam: Math.floor((micro % 1e6) / 1e3),
    fontScoreTableScore: micro % 1e3,
  };
}

export function packScoreTableSizes(settings) {
  return packSponsorColor(packTeamLogos(packAllButSponsorColor(settings)));
}

function packAllButSponsorColor(settings) {
  const next = { ...settings };
  const base = Math.round(next.sponsorH);
  const atDefaults =
    next.fontScoreTableCategory === DEFAULT_SETTINGS.fontScoreTableCategory &&
    next.fontScoreTableHeader === DEFAULT_SETTINGS.fontScoreTableHeader &&
    next.fontScoreTableTeam === DEFAULT_SETTINGS.fontScoreTableTeam &&
    next.fontScoreTableScore === DEFAULT_SETTINGS.fontScoreTableScore;
  if (atDefaults) {
    next.sponsorH = base;
    return packPairLayout(
      packTodayMatchSizes(packLogoTop(packScoreTableRank(next))),
    );
  }
  const cat = next.fontScoreTableCategory;
  const header = next.fontScoreTableHeader;
  const team = next.fontScoreTableTeam;
  const score = next.fontScoreTableScore;
  next.sponsorH = base + cat / 1000 + header / 1e6 + team / 1e9 + score / 1e12;
  return packPairLayout(
    packTodayMatchSizes(packLogoTop(packScoreTableRank(next))),
  );
}

function packScoreTableRank(settings) {
  const next = { ...settings };
  const padding = nearestHalf(next.headerPaddingVw);
  if (next.fontScoreTableRank === DEFAULT_SETTINGS.fontScoreTableRank) {
    next.headerPaddingVw = padding;
    return next;
  }
  next.headerPaddingVw = padding + next.fontScoreTableRank / 100000;
  return next;
}

// Logo top space rides in the extra decimals of horizontal margin (5.00004vw
// still lays out as 5vw). Stored as half-steps so 0.5vh survives the socket.
function unpackLogoTop(marginHVw) {
  if (typeof marginHVw !== "number" || !Number.isFinite(marginHVw)) return null;
  const margin = nearestHalf(marginHVw);
  const halves = Math.round((marginHVw - margin) * 100000);
  if (halves <= 0 || halves > 48) return null;
  return halves / 2;
}

// Today's Matches text sizes ride in the fractional part of court-name size.
// 20.036036018024px still renders as 20px. An integer means "use defaults".
function unpackTodayMatchSizes(courtNameSize) {
  if (typeof courtNameSize !== "number" || !Number.isFinite(courtNameSize)) {
    return null;
  }
  const micro = Math.round((courtNameSize - Math.round(courtNameSize)) * 1e12);
  if (micro <= 0) return null;
  return {
    fontTodayTitle: Math.floor(micro / 1e9),
    fontTodayCourt: Math.floor((micro % 1e9) / 1e6),
    fontTodayBadge: Math.floor((micro % 1e6) / 1e3),
    fontTodayTeam: micro % 1e3,
  };
}

function packTodayMatchSizes(settings) {
  const next = { ...settings };
  const base = Math.round(next.courtNameSize);
  const atDefaults =
    next.fontTodayTitle === DEFAULT_SETTINGS.fontTodayTitle &&
    next.fontTodayCourt === DEFAULT_SETTINGS.fontTodayCourt &&
    next.fontTodayBadge === DEFAULT_SETTINGS.fontTodayBadge &&
    next.fontTodayTeam === DEFAULT_SETTINGS.fontTodayTeam;
  if (atDefaults) {
    next.courtNameSize = base;
    return next;
  }
  const title = next.fontTodayTitle;
  const court = next.fontTodayCourt;
  const badge = next.fontTodayBadge;
  const team = next.fontTodayTeam;
  next.courtNameSize =
    base + title / 1000 + court / 1e6 + badge / 1e9 + team / 1e12;
  return next;
}

function packLogoTop(settings) {
  const next = { ...settings };
  const margin = nearestHalf(next.marginHVw);
  const halves = Math.round((next.logoTopVh ?? 0) * 2);
  if (halves <= 0) {
    next.marginHVw = margin;
    return next;
  }
  next.marginHVw = margin + halves / 100000;
  return next;
}

export function applySettings(settings) {
  const s = mergeSettings(settings);
  const root = document.documentElement;
  root.style.setProperty("--font-game-score-lg", s.fontGameScore + "px");
  root.style.setProperty("--font-score", Math.round(s.fontSetScore) + "px");
  if (s.pairLayout === "vertical") {
    root.dataset.multiPair = "vertical";
  } else {
    delete root.dataset.multiPair;
  }
  root.style.setProperty("--display-player-name-size", s.fontPlayerName + "px");
  root.style.setProperty("--font-3xl", s.fontHeaderLabel + "px");
  root.style.setProperty("--display-logo-header-h", s.logoHeaderH + "px");
  root.style.setProperty("--display-logo-cup-h", Math.round(s.logoCupH) + "px");
  if (s.teamLogosMultiLive === "hide") {
    root.dataset.multiTeamLogos = "hide";
  } else {
    delete root.dataset.multiTeamLogos;
  }
  if (s.teamLogosScoreTable === "show") {
    root.dataset.scoreTableTeamLogos = "show";
  } else {
    delete root.dataset.scoreTableTeamLogos;
  }
  root.style.setProperty(
    "--display-logo-team-size",
    Math.round(s.logoTeamSize) + "px",
  );
  if (s.sponsorBarColor) {
    root.style.setProperty("--display-sponsor-bar-bg", s.sponsorBarColor);
  } else {
    root.style.removeProperty("--display-sponsor-bar-bg");
  }
  root.style.setProperty("--display-margin-h", nearestHalf(s.marginHVw) + "vw");
  root.style.setProperty("--display-margin-top", s.marginTopVh + "vh");
  root.style.setProperty("--display-logo-top", (s.logoTopVh ?? 0) + "vh");
  root.style.setProperty(
    "--display-court-name-size",
    Math.round(s.courtNameSize) + "px",
  );
  root.style.setProperty("--display-today-title", s.fontTodayTitle + "px");
  root.style.setProperty("--display-today-court", s.fontTodayCourt + "px");
  root.style.setProperty("--display-today-badge", s.fontTodayBadge + "px");
  root.style.setProperty("--display-today-team", s.fontTodayTeam + "px");
  root.style.setProperty("--display-sponsor-h", Math.round(s.sponsorH) + "px");
  root.style.setProperty(
    "--display-header-padding-h",
    nearestHalf(s.headerPaddingVw) + "vw",
  );
  root.style.setProperty(
    "--display-score-table-rank",
    s.fontScoreTableRank + "px",
  );
  root.style.setProperty(
    "--display-score-table-category",
    s.fontScoreTableCategory + "px",
  );
  root.style.setProperty(
    "--display-score-table-header",
    s.fontScoreTableHeader + "px",
  );
  root.style.setProperty(
    "--display-score-table-team",
    s.fontScoreTableTeam + "px",
  );
  root.style.setProperty(
    "--display-score-table-score",
    s.fontScoreTableScore + "px",
  );
}

function getStorageKey(displayId) {
  return `playpro_display_settings_${displayId}`;
}

function getChannelName(displayId) {
  return `playpro_display_settings_${displayId}`;
}

function loadSettingsFromStorage(displayId) {
  try {
    const raw = localStorage.getItem(getStorageKey(displayId));
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore parse errors
  }
  return { ...DEFAULT_SETTINGS };
}

function saveSettingsToStorage(displayId, settings) {
  try {
    localStorage.setItem(getStorageKey(displayId), JSON.stringify(settings));
  } catch {
    // quota exceeded or private mode — ignore
  }
}

function clearSettingsFromStorage(displayId) {
  localStorage.removeItem(getStorageKey(displayId));
}

const noop = () => {};

/**
 * useDisplaySettings
 *
 * listenOnly=false — master panel mode:
 *   returns { settings, updateSetting, resetSettings, isConnected }
 *
 * listenOnly=true — display screen mode:
 *   applies settings on mount, subscribes to socket + BroadcastChannel
 *   returns null
 */
export function useDisplaySettings({
  displayId = null,
  listenOnly = false,
} = {}) {
  const [settings, setSettings] = useState(() =>
    displayId
      ? mergeSettings(loadSettingsFromStorage(displayId))
      : { ...DEFAULT_SETTINGS },
  );
  const [isConnected, setIsConnected] = useState(false);
  const channelRef = useRef(null);
  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const applyAndPersist = useCallback(
    (next) => {
      const merged = mergeSettings(next);
      applySettings(merged);
      if (displayId) {
        saveSettingsToStorage(displayId, merged);
      }
      return merged;
    },
    [displayId],
  );

  // Load cached settings when displayId changes
  useEffect(() => {
    if (!displayId) {
      applySettings(DEFAULT_SETTINGS);
      if (!listenOnly) {
        setSettings({ ...DEFAULT_SETTINGS });
      }
      return;
    }
    const cached = mergeSettings(loadSettingsFromStorage(displayId));
    setSettings(cached);
    applySettings(cached);
  }, [displayId, listenOnly]);

  // BroadcastChannel — same-browser tab sync
  useEffect(() => {
    if (!displayId) return;

    const channel = new BroadcastChannel(getChannelName(displayId));
    channelRef.current = channel;
    channel.onmessage = (e) => {
      if (e.data && typeof e.data === "object") {
        const merged = mergeSettings(e.data);
        applySettings(merged);
        if (!listenOnly) {
          setSettings(merged);
        }
      }
    };

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [displayId, listenOnly]);

  // Socket sync — cross-device
  useEffect(() => {
    if (!displayId) return;

    let cancelled = false;

    const setup = async () => {
      try {
        await socketMatchService.connect();
        if (cancelled) return;

        setIsConnected(socketMatchService.isConnected);

        const onUpdate = (data) => {
          if (data?.settings) {
            const merged = applyAndPersist(data.settings);
            if (!listenOnly) {
              setSettings(merged);
            }
          }
        };

        await socketMatchService.listenToDisplaySettings(displayId, onUpdate);

        const serverSettings =
          await socketMatchService.requestDisplaySettings(displayId);
        if (!cancelled && serverSettings) {
          const merged = applyAndPersist(serverSettings);
          if (!listenOnly) {
            setSettings(merged);
          }
        }
      } catch {
        if (!cancelled) {
          setIsConnected(false);
        }
      }
    };

    setup();

    const interval = setInterval(() => {
      setIsConnected(socketMatchService.isConnected);
    }, 2000);

    return () => {
      cancelled = true;
      clearInterval(interval);
      socketMatchService.stopListeningToDisplaySettings(displayId);
    };
  }, [displayId, listenOnly, applyAndPersist]);

  const updateSetting = useCallback(
    (key, value) => {
      if (!displayId) return;
      const next = packScoreTableSizes({
        ...settingsRef.current,
        [key]: value,
      });
      settingsRef.current = next;
      setSettings(next);
      applyAndPersist(next);
      channelRef.current?.postMessage(next);
      socketMatchService.emitUpdateDisplaySettings(displayId, next);
    },
    [displayId, applyAndPersist],
  );

  const resetSettings = useCallback(() => {
    if (!displayId) return;
    const next = { ...DEFAULT_SETTINGS };
    setSettings(next);
    applyAndPersist(next);
    clearSettingsFromStorage(displayId);
    channelRef.current?.postMessage(next);
    socketMatchService.emitUpdateDisplaySettings(displayId, next);
  }, [displayId, applyAndPersist]);

  if (listenOnly) return null;

  if (!displayId) {
    return {
      settings: { ...DEFAULT_SETTINGS },
      updateSetting: noop,
      resetSettings: noop,
      isConnected: false,
    };
  }

  return { settings, updateSetting, resetSettings, isConnected };
}

export default useDisplaySettings;
