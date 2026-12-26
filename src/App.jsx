import { useEffect, useRef, useState } from "react";
import "./App.css";
import ScorePortal from "./pages/ScorePortal";
import TimeTable from "./pages/TimeTable";
import ScoreTable from "./pages/ScoreTable";
import Layout from "./components/Layout";
import LiveScore from "./pages/LiveScore";
// import MatchesTimetableScreen from "./screens/MatchesTimetableScreen";
import Home from "./pages/Home";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import ScoreCard from "./pages/ScoringCard";
import TodayMatch from "./pages/TodayMatch";
import LiveCourt from "./pages/LiveCourt";
import MultiCourtLive from "./pages/MultiCourtLive";
import MultiCourtSchedule from "./pages/MultiCourtSchedule";
import Common from "./helper/common";
import Scoreboard from "./live/overlays/scorebar";
import NullLayout from "./components/NullLayout";
import UmpirePage from "./pages/UmpirePage";
import UserPage from "./pages/UserPage";
import { UmpireApp } from "./umpireScoring";
import ScorePage from "./pages/ScoreViewer/ScorePage";
import StreamingHome from "./pages/streaming/SteamingHome";
import StreamingLiveCourt from "./pages/streaming/StreamingLiveCourt";
import ScorebugSetup from "./pages/streaming/ScorebugSetup";
import AdminNavigation from "./pages/AdminNavigation";
import LoginPage from "./umpireScoring/pages/LoginPage";
import MatchListPage from "./umpireScoring/pages/MatchListPage";
import ScoreUploadPage from "./umpireScoring/pages/ScoreUploadPage";
import { UmpireProvider } from "./umpireScoring/context/UmpireContext";
import TournamentThemeProvider from "./components/TournamentThemeProvider";
import { TournamentImagesProvider } from "./context/TournamentImagesContext";

import Padelverse from "./pages/Padelverse";
import TMP from "./pages/TMP";
import TMPWMO from "./pages/TMPWMO";
import HeritageCup from "./pages/HeritageCup";
import DwPadel from "./pages/DwPadel";
import Kbmc from "./pages/Kbmc";
import PadelverseOnedayTounament from "./pages/PadelverseOnedayTounament";
import FipPromises from "./pages/FipPromises";
import FipBronze from "./pages/FipBronze";
import PadelForPink from "./pages/PadelForPink";
import Hoh from "./pages/Hoh";
import KfcPadel from "./pages/KfcPadel";
import Apccl from "./pages/Apccl";
import AppChallenger from "./pages/AppChallenger";
import PremierPadelLeague from "./pages/PremierPadelLeague";
import PplDec from "./pages/PplDec";
import SindClub from "./pages/SindClub";
import CscPadel from "./pages/CscPadel";
import SeniorPadel from "./pages/SeniorPadel";
import Lst from "./pages/Lst";
import Upl from "./pages/Upl";
import Imd from "./pages/Imd";
import FirstServe from "./pages/FirstServe";
import Chinioti from "./pages/Chinioti";
import Mmi3 from "./pages/Mmi3";
import GameNight from "./pages/GameNight";
import GameNight2 from "./pages/GameNight2";
import LaksonPadelLeague from "./pages/LaksonPadelLeague";
import SportsNight from "./pages/SportsNight";
import Ignite from "./pages/Ignite";
import MultiClub from "./pages/MultiClub";
import PadAzadiCup from "./pages/PadAzadiCup";
import AlNadiAlBurhani from "./pages/AlNadiAlBurhani";
import GK from "./pages/GK";
import Links from "./pages/live/Links";
import Appt from "./pages/Appt";
import MMI from "./pages/mmi";
import ShamsiPadelOpen from "./pages/ShamsiPadelOpen";
import OGS from "./pages/ogs";
import Centenary from "./pages/centenary";
import DisplayMaster from "./pages/DisplayMaster";
import Indolj from "./pages/indolj";
import PadelverseTams from "./pages/PadelverseTams";
import LegendsPadelOpen from "./pages/LegendsPadelOpen";
import Fixture from "./pages/Fixture";

function App() {
  const isLoaded = useRef(false);

  useEffect(() => {
    if (!isLoaded.current) {
      Common.ApiService.getInstance().initialize(Common.AppConstant.serviceUrl);
      isLoaded.current = true;
    }
  }, []);
  return (
    <Router>
      <UmpireProvider>
        <TournamentThemeProvider>
          <TournamentImagesProvider>
            <Routes>
              {/* Root route - Login Page First */}
              <Route path="/" element={<NullLayout />}>
                <Route index element={<LoginPage />} />
                <Route path="matches" element={<MatchListPage />} />
                <Route path="score-upload" element={<ScoreUploadPage />} />
                <Route path="scorebar" element={<Scoreboard />} />
                <Route path="streaming-home" element={<StreamingHome />} />
                <Route
                  path="streaming-live-court"
                  element={<StreamingLiveCourt />}
                />
                {/* <Route path="multi-court-live" element={<MultiCourtLive />} /> */}
                <Route
                  path="scorebar/:tournamentId/:matchId"
                  element={<Scoreboard />}
                />
              </Route>

              <Route
                path="/streaming-live-court"
                element={<StreamingLiveCourt />}
              />

              <Route path="/live/links" element={<Links />} />

              {/* Main Application Routes with Layout */}
              <Route path="/home" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="live-court" element={<LiveCourt />} />
                <Route path="padelverse" element={<Padelverse />} />
                <Route path="tmp" element={<TMP />} />
                <Route path="tmpwmo" element={<TMPWMO />} />
                <Route path="heritage-cup" element={<HeritageCup />} />
                <Route path="dw-padel" element={<DwPadel />} />
                <Route path="kbmc" element={<Kbmc />} />
                <Route
                  path="padelverse-oneday-tounament"
                  element={<PadelverseOnedayTounament />}
                />
                <Route path="fip-promises" element={<FipPromises />} />
                <Route path="fip-bronze" element={<FipBronze />} />
                <Route path="padel-for-pink" element={<PadelForPink />} />
                <Route path="hoh" element={<Hoh />} />
                <Route path="kfcpadel" element={<KfcPadel />} />
                <Route path="apccl" element={<Apccl />} />
                <Route path="appt2026" element={<AppChallenger />} />
                <Route
                  path="ppl"
                  element={<PremierPadelLeague />}
                />
                <Route path="ppl-dec" element={<PplDec />} />
                <Route path="sind-club" element={<SindClub />} />
                <Route path="csc-padel" element={<CscPadel />} />
                <Route path="senior-padel" element={<SeniorPadel />} />
                <Route path="lst" element={<Lst />} />
                <Route path="upl" element={<Upl />} />
                <Route path="imd" element={<Imd />} />
                <Route path="first-serve" element={<FirstServe />} />
                <Route path="chinioti" element={<Chinioti />} />
                <Route path="mmi3" element={<Mmi3 />} />
                <Route path="game-night" element={<GameNight />} />
                <Route path="game-night-2" element={<GameNight2 />} />
                <Route path="lakson-padel-league" element={<LaksonPadelLeague />} />
                <Route path="sports-night" element={<SportsNight />} />
                <Route path="ignite" element={<Ignite />} />
                <Route path="multiclub" element={<MultiClub />} />
                <Route path="pad-azadi-cup" element={<PadAzadiCup />} />
                <Route
                  path="al-nadi-al-burhani"
                  element={<AlNadiAlBurhani />}
                />
                <Route path="gk" element={<GK />} />
                <Route path="appt" element={<Appt />} />
                <Route path="mmi" element={<MMI />} />
                <Route path="shamsi-padel-open" element={<ShamsiPadelOpen />} />
                <Route path="ogs" element={<OGS />} />
                <Route path="centenary" element={<Centenary />} />
                <Route path="indolj" element={<Indolj />} />
                <Route path="padelverse-tams" element={<PadelverseTams />} />
                <Route path="legends" element={<LegendsPadelOpen />} />
                <Route
                  path="legends-padel-open"
                  element={<LegendsPadelOpen />}
                />
                <Route
                  path="live-court/:tournamentId/:matchId"
                  element={<LiveCourt />}
                />
                <Route path="multi-court-live" element={<MultiCourtLive />} />
                <Route path="display-master" element={<DisplayMaster />} />
                <Route path="scorebug-setup" element={<ScorebugSetup />} />
                <Route
                  path="multi-court-schedule"
                  element={<MultiCourtSchedule />}
                />
                <Route path="live-score" element={<LiveScore />} />
                <Route path="time-table" element={<TimeTable />} />
                <Route path="score-table" element={<ScoreTable />} />
                <Route path="fixture" element={<Fixture />} />
                <Route path="score-card" element={<ScoreCard />} />
                <Route path="today-match" element={<TodayMatch />} />
                <Route path="umpire" element={<UmpirePage />} />
                <Route path="viewer" element={<UserPage />} />
                <Route path="score-page" element={<ScorePage />} />
                <Route path="admin" element={<AdminNavigation />} />

                {/* <Route
            path="matches-timetable"
            element={<MatchesTimetableScreen />}
          /> */}
              </Route>

              {/* Umpire Scoring Routes - Standalone App */}
              {/* <Route path="umpire-scoring/*" element={<UmpireApp />} /> */}
            </Routes>
          </TournamentImagesProvider>
        </TournamentThemeProvider>
      </UmpireProvider>
    </Router>
  );
}

export default App;
