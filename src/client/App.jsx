import { useEffect, useRef, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Grid from "./components/Grid.jsx";
import Display from "./components/Display.jsx";
import DisplayFormedWords from "./components/DisplayFormedWords.jsx";
import Timer from "./components/Timer.jsx";
import DisplayScore from "./components/DisplayScore.jsx";
import GameRoom from "./components/GameRoom.jsx";
import PostmastersLedger from "./components/PostmastersLedger.jsx";
import { useNavigate, useLocation } from "react-router-dom";
import { useGame } from "./context/GameContext.jsx";

const App = () => {
  const { socket, isTimerActive, isGameplayed } = useGame();
  const [showLedger, setShowLedger] = useState(false);

  useEffect(() => {
    const onRoomError = ({ message }) => {
      toast.error(message, { toastId: message });
    };
    socket.on("error", onRoomError);

    return () => {
      socket.off("error", onRoomError);
    };
  }, [socket]);

  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const checkedInitialLocation = useRef(false);

  useEffect(() => {
    if (checkedInitialLocation.current) return;
    checkedInitialLocation.current = true;

    const isReload =
      performance.getEntriesByType("navigation")[0]?.type === "reload";
    const isRoomLocation =
      pathname === "/room" || new URLSearchParams(search).has("roomId");

    if (isReload && isRoomLocation) {
      navigate("/", { replace: true });
    }
  }, [navigate, pathname, search]);

  return (
    <div className="flex min-h-screen flex-col items-center overflow-x-hidden supports-[height:100dvh]:min-h-dvh">
      <ToastContainer />
      <div
        className={`my-auto flex w-full flex-col items-center py-4 ${isTimerActive ? "max-w-3xl px-2" : "max-w-xl px-4"}`}
      >
        {!isGameplayed &&
          (showLedger ? (
            <PostmastersLedger onBack={() => setShowLedger(false)} />
          ) : (
            <GameRoom onOpenLedger={() => setShowLedger(true)} />
          ))}

        {isTimerActive && (
          <div className="flex flex-col justify-center items-center w-full">
            <div className="relative mt-3 w-full max-w-sm px-1">
              <Timer />
              <ScoreAward />
            </div>
            <div className="game-grid-frame flex flex-col items-center justify-center w-full max-w-5xl bg-postcard-paper shadow-xl shadow-blush-300/20 border border-blush-100 p-2 mt-3 md:p-4">
              <div className="flex flex-col md:flex-row md:items-start justify-between w-full gap-4">
                <div className="flex flex-col items-center md:items-start w-full min-w-0 md:flex-1">
                  <div className="h-12 text-2xl text-center tracking-widest self-center justify-center overflow-hidden mb-2">
                    <Display />
                  </div>
                  <div className="game-grid-frame w-full p-2 flex flex-col items-center overflow-hidden">
                    <div className="w-full max-w-full justify-center">
                      <Grid />
                    </div>
                  </div>
                </div>
                <div className="game-grid-frame flex flex-col items-start w-full md:w-64 lg-w-72 bg-[#d2f2dd] text-[#382331] md:p-4 p-4 flex-shrink-0">
                  <DisplayFormedWords />
                </div>
              </div>
            </div>
          </div>
        )}

        {isGameplayed && !isTimerActive && <DisplayScore />}
      </div>
    </div>
  );
};

const ScoreAward = () => {
  const { scoreAward } = useGame();
  const [visibleAward, setVisibleAward] = useState(null);

  useEffect(() => {
    if (!scoreAward) return;
    setVisibleAward(scoreAward);
    const timeout = setTimeout(() => setVisibleAward(null), 1100);
    return () => clearTimeout(timeout);
  }, [scoreAward]);

  if (!visibleAward) return null;

  return (
    <span
      key={visibleAward.id}
      className="score-award absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-md border border-[#b48c9a] bg-postcard-paper px-2.5 py-1 font-mono text-sm font-bold text-plum shadow-md"
      aria-live="polite"
    >
      +{visibleAward.amount} pts
    </span>
  );
};

export default App;
