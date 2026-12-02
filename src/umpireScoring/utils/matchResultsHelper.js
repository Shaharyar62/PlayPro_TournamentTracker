/**
 * Match Results Helper
 * Prepares match results data for API upload according to MATCH_RESULTS_API_GUIDE.md
 */

// Constants matching the API guide
export const TOURNAMENT_MATCH_RESULT = {
  NOT_UPLOADED: 0,
  TEAM_A_WON: 1,
  TEAM_B_WON: 2,
  TIED: 3,
  NO_RESULT: 4,
};

export const TOURNAMENT_MATCH_PLAY_STATUS = {
  PENDING: 0,
  IN_PROGRESS: 1,
  COMPLETED: 2,
};

// /**
//  * Extract player ID from player object or string
//  * @param {Object|string} player - Player object with id/playerId/name or string name
//  * @param {number} index - Fallback index if no ID found
//  * @returns {number} Player ID
//  */
// function extractPlayerId(player, index) {
//   if (typeof player === "object" && player !== null) {
//     // Priority 1: Check for playerId property (most common)
//     if (typeof player.playerId === "number") {
//       return player.playerId;
//     }
//     if (
//       typeof player.playerId === "string" &&
//       !isNaN(parseInt(player.playerId))
//     ) {
//       return parseInt(player.playerId);
//     }

//     // Priority 2: Check for id property
//     if (typeof player.id === "number") {
//       return player.id;
//     }
//     if (typeof player.id === "string" && !isNaN(parseInt(player.id))) {
//       return parseInt(player.id);
//     }
//   }
//   // Fallback to index (0-based, but we'll use 1-based for safety)
//   return index + 1;
// }

/**
 * Get team players from match data (handles both teamA/teamB and team1/team2 formats)
 * @param {Object} matchData - Match data object
 * @param {string} teamKey - "team1" or "team2"
 * @returns {Array} Array of player objects/strings
 */
function getTeamPlayers(matchData, teamKey) {
  // Try team1/team2 first (from matchState)
  if (matchData.team1 && teamKey === "team1") {
    return matchData.team1.players || [];
  }
  if (matchData.team2 && teamKey === "team2") {
    return matchData.team2.players || [];
  }

  // Try teamA/teamB (from match object)
  if (matchData.teamA && teamKey === "team1") {
    return matchData.teamA.players || [];
  }
  if (matchData.teamB && teamKey === "team2") {
    return matchData.teamB.players || [];
  }

  return [];
}

/**
 * Validate input data
 * @param {Object} matchData - Match data
 * @param {string} winnerTeam - Winner team ("Team 1" or "Team 2")
 * @param {Object} sets - Sets data
 * @throws {Error} If validation fails
 */
function validateInputs(matchData, winnerTeam, sets) {
  if (!matchData) {
    throw new Error("Invalid match data: matchData is required");
  }

  const team1Players = getTeamPlayers(matchData, "team1");
  const team2Players = getTeamPlayers(matchData, "team2");

  if (!team1Players || team1Players.length === 0) {
    throw new Error("Invalid match data: Team 1 players are required");
  }

  if (!team2Players || team2Players.length === 0) {
    throw new Error("Invalid match data: Team 2 players are required");
  }

  if (!winnerTeam || (winnerTeam !== "Team 1" && winnerTeam !== "Team 2")) {
    throw new Error('Invalid winner team: must be "Team 1" or "Team 2"');
  }

  if (!sets || typeof sets !== "object") {
    throw new Error("Invalid sets data: sets must be an object");
  }

  // Validate match ID
  const matchId = matchData.id || matchData.tournamentScheduleId;
  if (!matchId) {
    throw new Error("Invalid match data: match ID is required");
  }
}

/**
 * Get set data with defaults
 * @param {Object} sets - Sets data object
 * @param {number} round - Round number (0-based)
 * @returns {Object} Set data with defaults
 */
function getSetData(sets, round) {
  const setKey = round.toString();
  const setData = sets[setKey] || {};

  return {
    team1Games: setData.team1Games || 0,
    team2Games: setData.team2Games || 0,
    isTiebreak: setData.isTiebreak || false,
    isSuperTiebreak: setData.isSuperTiebreak || false,
    superTieBreakScore1: setData.superTieBreakScore1 || 0,
    superTieBreakScore2: setData.superTieBreakScore2 || 0,
    tiebreakScore1: setData.tiebreakScore1 || 0,
    tiebreakScore2: setData.tiebreakScore2 || 0,
  };
}

/**
 * Prepares match results data structure for API upload
 * @param {Object} matchData - Match data containing teams and sets information
 * @param {string} winnerTeam - "Team 1" or "Team 2"
 * @param {Object} sets - Sets data object with set indices as keys
 * @returns {Object} Formatted results object ready for API
 */
export function prepareMatchResults(matchData, winnerTeam, sets) {
  // Validate inputs
  validateInputs(matchData, winnerTeam, sets);

  const results = [];
  const team1Players = matchData.team1?.players || [];
  const team2Players = matchData.team2?.players || [];
  console.log("team1Players", team1Players);
  console.log("team2Players", team2Players);

  const isTeam1Winner = winnerTeam === "Team 1";
  const resultType = isTeam1Winner
    ? TOURNAMENT_MATCH_RESULT.TEAM_A_WON
    : TOURNAMENT_MATCH_RESULT.TEAM_B_WON;

  // Process Team 1 players (Side A)
  team1Players.forEach((player) => {
    console.log("player", player);
    // For each set (round 1, 2, 3)
    for (let round = 0; round <= 2; round++) {
      const setsData = getSetData(sets, round);

      // Use games as points for all sets, including super tiebreak
      let team1Points = setsData.team1Games || 0;

      results.push({
        bookingResultTmpId: 0,
        playerId: player.playerId,
        side: "A",
        round: round + 1,
        points: team1Points,
        gameType: 1,
        resultType: resultType,
      });
      console.log("results", results);
    }
  });

  // Process Team 2 players (Side B)
  team2Players.forEach((player, playerIndex) => {
    // For each set (round 1, 2, 3)
    for (let round = 0; round <= 2; round++) {
      const setsData = getSetData(sets, round);

      // Use games as points for all sets, including super tiebreak
      let team2Points = setsData.team2Games || 0;

      results.push({
        bookingResultTmpId: 0,
        playerId: player.playerId,
        side: "B",
        round: round + 1,
        points: team2Points,
        gameType: 1,
        resultType: resultType,
      });
    }
  });

  // Get match ID
  const tournamentScheduleId = matchData.id || matchData.tournamentScheduleId;

  return {
    results: JSON.stringify(results),
    matchResult: resultType,
    tiebreak_results: "",
    tournamentScheduleId: parseInt(tournamentScheduleId.toString()),
    playStatus: TOURNAMENT_MATCH_PLAY_STATUS.COMPLETED,
    isReUploadResult: false,
  };
}

/** Whether a set column on the live court screens is the super tiebreak. */
export const isSuperTiebreakSet = (liveMatchData, setIndex) =>
  setIndex === 2 &&
  (liveMatchData?.matchSettings?.matchFormat === 2 ||
    !!liveMatchData?.sets?.["2"]?.isSuperTiebreak);

/**
 * API fallback that keeps scoring BE state (sets incl. STB) for the same
 * match, so a finished match isn't replaced by API data that has no STB.
 */
export const keepScoringState = (prev, apiMatch) => {
  if (!prev?.sets || !apiMatch) return apiMatch;
  const sameMatch = prev.courtId
    ? true
    : String(prev.matchId).replace(/^(dev|prod)_/, "") === String(apiMatch.id);
  return sameMatch ? prev : apiMatch;
};

/**
 * Set columns on live score screens. A two-set + super tiebreak match shows
 * only S1/S2; the STB lives in the Score cell (see getStbScore).
 */
export const getSetColumnCount = (liveMatchData) => {
  if (liveMatchData?.matchSettings?.matchFormat === 2) return 2;
  return liveMatchData?.matchSettings?.numberOfSets || 3;
};

/** Finished super tiebreak score for the Score cell, or null if none. */
export const getStbScore = (liveMatchData, teamIndex) => {
  const stb = liveMatchData?.sets?.["2"];
  return stb?.isSuperTiebreak ? stb[`team${teamIndex}Games`] || 0 : null;
};

/** Heading over the Score cell. */
export const getScoreHeaderText = (liveMatchData) => {
  if (liveMatchData?.isInSuperTiebreak) return "SUPER TIE BREAK";
  if (liveMatchData?.isInTiebreak) return "TIE BREAK";
  if (getStbScore(liveMatchData, 1) !== null) return "STB";
  return "SCORE";
};
