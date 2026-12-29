import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useGame } from "../context/GameContext.jsx";
import { useCreateRoom } from "../hooks/useCreateRoom";
import { useJoinRoom } from "../hooks/useJoinRoom";
import Instructions from "./Instructions.jsx";
import "./postcard.css";

const GameRoom = ({ onOpenLedger }) => {
  const {
    socket,
    hasJoinedRoom,
    roomId,
    setRoomId,
    playerName,
    playerId,
    setPlayerName,
    setPlayerToken,
    playSound,
  } = useGame();
  const [manualRoomCode, setManualRoomCode] = useState("");
  const [players, setPlayers] = useState([]);
  const [inRoom, setInRoom] = useState(false);
  const [isStartingGame, setIsStartingGame] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(60);
  const [searchParams] = useSearchParams();
  const { mutateAsync: createRoomMutation, isPending: isCreatingRoom } =
    useCreateRoom();
  const { mutateAsync: joinRoomMutation, isPending: isJoiningRoom } =
    useJoinRoom();

  const inviteRoomId = searchParams.get("roomId")?.trim();
  const roomToJoin = inviteRoomId || manualRoomCode.trim();
  const roomLink = `${window.location.origin}${import.meta.env.BASE_URL}#/room?roomId=${roomId}`;

  const copyToclipboard = async () => {
    try {
      await navigator.clipboard.writeText(roomLink);
      toast.success("Your invitation is ready to send.", {
        toastId: "room-link-copied",
      });
    } catch {
      toast.error("Couldn't prepare the invitation link.", {
        toastId: "room-link-copy-error",
      });
    }
  };

  const createRoom = async () => {
    try {
      const data = await createRoomMutation({ player: playerName, playerId });
      setRoomId(data.roomId);
      setPlayerToken(data.playerToken);
      setInRoom(true);
    } catch (error) {
      toast.error(
        error.status
          ? error.message
          : "Couldn't open your post office. Please try again.",
      );
    }
  };

  const joinRoom = async () => {
    try {
      const data = await joinRoomMutation({
        roomId: roomToJoin,
        player: playerName,
        playerId,
      });
      setPlayerToken(data.playerToken);
      setInRoom(true);
      setRoomId(roomToJoin);
    } catch (error) {
      const message = error.status
        ? error.message
        : "Couldn't join this route. Please try again.";
      toast.error(message, { toastId: message });
    }
  };

  const startGame = () => {
    if (!socket.connected || !hasJoinedRoom) return;
    setIsStartingGame(true);
    socket.emit("start_game", { roomId, durationSeconds });
  };

  useEffect(() => {
    const onPlayersUpdated = ({ players }) => setPlayers(players);
    const resetStarting = () => setIsStartingGame(false);
    socket.on("update_players", onPlayersUpdated);
    socket.on("error", resetStarting);
    socket.on("disconnect", resetStarting);

    return () => {
      socket.off("update_players", onPlayersUpdated);
      socket.off("error", resetStarting);
      socket.off("disconnect", resetStarting);
    };
  }, [socket]);

  const addressedRoom = inRoom ? roomId : inviteRoomId;
  const busy = isCreatingRoom || isJoiningRoom;

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={onOpenLedger}
        className="absolute -top-6 right-1 font-mono text-xs font-semibold uppercase tracking-widest text-plum underline decoration-[#b48c9a] underline-offset-2"
      >
        <span aria-hidden="true">▤ </span>Your Ledger
      </button>
      <article className="postcard w-full" aria-labelledby="room-heading">
        <div className="px-4 pb-5 pt-4 sm:px-7 sm:pb-6">
          <header className="flex items-baseline justify-between gap-3 border-b border-[#dcccbf] pb-2 font-mono text-xs text-[#735066]">
            <div className="flex min-w-0 items-center gap-2">
              <Instructions />
              <span className="truncate font-semibold uppercase tracking-widest">
                Wordrop Post Office
              </span>
            </div>
            {inRoom ? (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setIsSettingsOpen(true)}
                className="shrink-0 font-semibold uppercase tracking-widest underline decoration-[#b48c9a] underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#735066]"
              >
                Route settings
              </button>
            ) : (
              <span className="shrink-0 text-right">
                {new Date().toLocaleDateString(undefined, {
                  dateStyle: "medium",
                })}
              </span>
            )}
          </header>

          <div className="mt-5 flex items-center justify-between gap-3">
            <h1
              id="room-heading"
              className="min-w-0 break-words font-serif text-3xl italic text-plum sm:text-4xl"
            >
              {inRoom
                ? `route ${addressedRoom}`
                : inviteRoomId
                  ? "you’re invited!"
                  : "wordrop"}
            </h1>
            <span
              aria-hidden="true"
              className="postcard-stamp w-20 shrink-0 sm:w-24"
            />
          </div>

          {!inRoom ? (
            <>
              <p className="mt-1 text-sm">
                every word is mail for your parcel. seal it well before the post
                drops!
              </p>
              <form
                className="mt-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (busy || !playerName.trim()) return;
                  playSound();
                  if (inviteRoomId) joinRoom();
                  else createRoom();
                }}
              >
                <label
                  className="block font-serif text-lg"
                  htmlFor="player-name"
                >
                  start here
                </label>
                <div className="mt-1 flex items-center gap-2 sm:gap-3">
                  <input
                    id="player-name"
                    className="postcard-field flex-1"
                    autoComplete="nickname"
                    placeholder="what should we call you, postmaster?"
                    required
                    value={playerName}
                    onChange={(event) => setPlayerName(event.target.value)}
                  />
                  <button
                    type="submit"
                    className="postcard-action shrink-0 whitespace-nowrap"
                    disabled={busy || !playerName.trim()}
                  >
                    <span aria-hidden="true">💌</span>
                    {inviteRoomId
                      ? isJoiningRoom
                        ? "joining…"
                        : "join"
                      : isCreatingRoom
                        ? "creating…"
                        : "start"}
                  </button>
                </div>
              </form>
              {!inviteRoomId && (
                <form
                  className="mt-5 border-t-2 border-dashed border-[#d9c4b7] pt-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (busy || !playerName.trim() || !roomToJoin) return;
                    playSound();
                    joinRoom();
                  }}
                >
                  <label
                    className="block font-serif text-lg"
                    htmlFor="room-code"
                  >
                    got a route code?
                  </label>
                  <div className="mt-1 flex flex-wrap items-end gap-3">
                    <input
                      id="room-code"
                      className="postcard-field flex-[1_1_10rem]"
                      placeholder="route code"
                      inputMode="numeric"
                      required
                      value={manualRoomCode}
                      onChange={(event) =>
                        setManualRoomCode(event.target.value)
                      }
                    />
                    <button
                      type="submit"
                      className="postcard-action"
                      disabled={busy || !playerName.trim() || !roomToJoin}
                    >
                      <span aria-hidden="true">💌</span>
                      join
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <>
              <h2 className="mb-1 mt-5 font-serif text-xl font-semibold">
                today's crew{" "}
                <span className="font-mono text-xs font-normal">
                  · {players.length}
                </span>
              </h2>
              {players.length ? (
                <ul>
                  {players.map((player) => (
                    <li
                      key={player}
                      className="break-words border-b border-[#decec2] py-2 font-mono text-sm"
                    >
                      {player}
                      {player === playerName && " (you)"}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-2 text-sm" role="status">
                  waiting for players…
                </p>
              )}
              <footer className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={copyToclipboard}
                  className="min-h-11 font-mono text-sm text-plum underline underline-offset-4"
                >
                  invite to route
                </button>
                <button
                  type="button"
                  className="postcard-action"
                  onClick={() => {
                    playSound();
                    startGame();
                  }}
                  disabled={!hasJoinedRoom || isStartingGame}
                >
                  <span aria-hidden="true">💌</span>
                  {!hasJoinedRoom
                    ? "connecting…"
                    : isStartingGame
                      ? "starting…"
                      : "begin"}
                </button>
              </footer>
            </>
          )}
        </div>
      </article>
      {isSettingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#382331]/55 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsSettingsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="route-settings-heading"
            className="w-full max-w-md rounded-xl border border-[#dcccbf] bg-postcard-paper p-6 text-[#382331] shadow-2xl sm:p-8"
          >
            <h2
              id="route-settings-heading"
              className="font-serif text-2xl font-semibold text-plum"
            >
              Route settings
            </h2>
            <p className="mt-2 text-sm">Choose how long each game lasts.</p>
            <div className="mt-5 flex items-center justify-between gap-4">
              <label htmlFor="game-duration" className="font-serif text-lg">
                Game duration
              </label>
              <select
                id="game-duration"
                className="postcard-field w-auto min-w-24"
                value={durationSeconds}
                onChange={(event) =>
                  setDurationSeconds(Number(event.target.value))
                }
              >
                {[60, 90, 120].map((seconds) => (
                  <option key={seconds} value={seconds}>
                    {seconds}s
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                className="min-h-11 px-3 font-mono text-sm text-plum underline underline-offset-4"
                onClick={() => setIsSettingsOpen(false)}
              >
                close
              </button>
              <button
                type="button"
                className="postcard-action"
                onClick={() => setIsSettingsOpen(false)}
              >
                save
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default GameRoom;
