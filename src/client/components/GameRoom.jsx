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
    setPlayerName,
    setPlayerToken,
    playSound,
  } = useGame();
  const [manualRoomCode, setManualRoomCode] = useState("");
  const [players, setPlayers] = useState([]);
  const [inRoom, setInRoom] = useState(false);
  const [isStartingGame, setIsStartingGame] = useState(false);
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
      const data = await createRoomMutation(playerName);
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
    socket.emit("start_game", { roomId });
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
      {/* <button
        type="button"
        onClick={onOpenLedger}
        className="absolute -top-6 right-1 font-mono text-xs font-semibold uppercase tracking-widest text-plum underline decoration-[#b48c9a] underline-offset-2"
      >
        <span aria-hidden="true">▤ </span>Your Ledger
      </button> */}
      <article className="postcard w-full" aria-labelledby="room-heading">
        <div className="px-4 pb-5 pt-4 sm:px-7 sm:pb-6">
          <header className="flex items-baseline justify-between gap-3 border-b border-[#dcccbf] pb-2 font-mono text-xs text-[#735066]">
            <div className="flex min-w-0 items-center gap-2">
              <Instructions />
              <span className="truncate font-semibold uppercase tracking-widest">
                Wordrop Post Office
              </span>
            </div>
            <span className="shrink-0 text-right">
              {new Date().toLocaleDateString(undefined, {
                dateStyle: "medium",
              })}
            </span>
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
    </div>
  );
};

export default GameRoom;
