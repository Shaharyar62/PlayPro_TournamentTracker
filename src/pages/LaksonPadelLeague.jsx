import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import "../assets/css/home.css";
import { useTournamentImages } from "../context/TournamentImagesContext";

// Lakson Padel League 2026: categories 492 Pro (Men), 491 40+ (Men), 490 Women's
const TOURNAMENT_ID = "139";
const COURT_DISPLAY_ID = "111";
const MULTI_COURT_LIVE_DISPLAY_ID = "1111";
const MULTI_COURT_SCHEDULE_DISPLAY_ID = "1112";
const SCORE_TABLE_DISPLAY_ID = "1113";
const TODAY_MATCH_DISPLAY_ID = "1114";
const THEME_ID = "lakson";
const BUTTON_COLOR = "#0A47C4";

const COURT_IDS = "64,65,66,67,182,247";
const SCORE_TABLE_TOURNAMENT_IDS = "492,491,490";

const COURTS = [
  { courtId: "64", name: "Court 1" },
  { courtId: "65", name: "Court 2" },
  { courtId: "66", name: "Court 3" },
  { courtId: "67", name: "Court 4" },
  { courtId: "182", name: "Court 5" },
  { courtId: "247", name: "Court 6" },
];

const LaksonPadelLeague = () => {
  const images = useTournamentImages();

  const courtPages = COURTS.map(({ courtId, name }) => ({
    path: `/home/live-court?tournamentId=${TOURNAMENT_ID}&courtId=${courtId}&displayId=${COURT_DISPLAY_ID}&themeId=${THEME_ID}`,
    name,
    color: BUTTON_COLOR,
  }));

  const pages = [
    ...courtPages,
    {
      path: `/home/multi-court-live?tournamentId=${TOURNAMENT_ID}&courtId=${COURT_IDS}&displayId=${MULTI_COURT_LIVE_DISPLAY_ID}&themeId=${THEME_ID}`,
      name: "Multi Court Live",
      color: BUTTON_COLOR,
    },
    {
      path: `/home/multi-court-schedule?masterTournamentId=${TOURNAMENT_ID}&courtId=${COURT_IDS}&displayId=${MULTI_COURT_SCHEDULE_DISPLAY_ID}&themeId=${THEME_ID}`,
      name: "Multi Court Schedule",
      color: BUTTON_COLOR,
    },
    {
      path: `/home/score-table?tournamentIds=${SCORE_TABLE_TOURNAMENT_IDS}&groupDisplayTime=10&refreshInterval=2&tournamentId=${TOURNAMENT_ID}&displayId=${SCORE_TABLE_DISPLAY_ID}&themeId=${THEME_ID}`,
      name: "Score Table",
      color: BUTTON_COLOR,
    },
    {
      path: `/home/today-match?tournamentId=${TOURNAMENT_ID}&displayId=${TODAY_MATCH_DISPLAY_ID}&themeId=${THEME_ID}`,
      name: "Today's Matches",
      color: BUTTON_COLOR,
    },
  ];

  return (
    <div className="home-container">
      <div className="home-header">
        <img width={300} src={images.playpro} alt="logo" />
      </div>

      <div className="buttons-grid">
        {pages.map((page, index) => (
          <motion.div
            key={page.path}
            className="button-wrapper"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link
              to={page.path}
              className="nav-button"
              style={{ backgroundColor: page.color }}
            >
              <motion.div
                className="button-content"
                whileHover={{ rotate: [0, -5, 5, -5, 0] }}
                transition={{ duration: 0.5 }}
              >
                {page.name}
              </motion.div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default LaksonPadelLeague;
