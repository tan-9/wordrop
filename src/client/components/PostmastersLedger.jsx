import { useGame } from "../context/GameContext.jsx";
import { usePlayerLedger } from "../hooks/usePlayerLedger.js";
import "./postcard.css";

const LedgerTile = ({ label, value, detail }) => (
  <section className="border border-[#dcccbf] bg-[#fffaf0] px-3 py-4 text-center sm:px-4">
    <h2 className="font-mono text-[0.65rem] font-semibold uppercase tracking-widest text-[#735066] sm:text-xs">
      {label}
    </h2>
    <p className="mt-2 break-words font-serif text-2xl font-semibold leading-tight text-plum sm:text-3xl">
      {value}
    </p>
    {detail && (
      <p className="mt-1 font-mono text-xs text-[#624c59]">{detail}</p>
    )}
  </section>
);

const PostmastersLedger = ({ onBack }) => {
  const { playerId } = useGame();
  const { data, isLoading, isError } = usePlayerLedger(playerId);
  const hasGames = (data?.gamesPlayed ?? 0) > 0;

  return (
    <article className="postcard w-full" aria-labelledby="ledger-heading">
      <div className="px-4 pb-5 pt-4 sm:px-7 sm:pb-6">
        <header className="flex items-baseline justify-between gap-3 border-b border-[#dcccbf] pb-2 font-mono text-xs text-[#735066]">
          <span className="font-semibold uppercase tracking-widest">
            Tan's Post Office
          </span>
          <span className="shrink-0 text-right">PERSONAL RECORD</span>
        </header>

        <div className="my-5 flex items-center justify-between gap-3 sm:gap-5">
          <h1
            id="ledger-heading"
            className="mt-1 min-w-0 break-words font-serif text-3xl italic leading-tight text-plum sm:text-4xl"
          >
            Your Ledger
          </h1>
          <span
            aria-hidden="true"
            className="postcard-stamp w-20 shrink-0 sm:w-24"
          />
        </div>

        {isLoading ? (
          <p
            className="border-y-2 border-dashed border-[#d9c4b7] bg-[#f8efdf] px-4 py-5 text-center text-sm"
            role="status"
          >
            Gathering your ledger entries…
          </p>
        ) : isError ? (
          <p
            className="border-y-2 border-dashed border-[#d9c4b7] bg-[#f8efdf] px-4 py-5 text-center text-sm"
            role="alert"
          >
            Your ledger couldn't be loaded right now. Please try again later.
          </p>
        ) : hasGames ? (
          <div
            className="grid grid-cols-2 gap-3 sm:gap-4"
            aria-label="Your game records"
          >
            <LedgerTile label="Games played" value={data.gamesPlayed} />
            <LedgerTile
              label="Highest score"
              value={data.highestScore}
              detail="points in one game"
            />
            <LedgerTile
              label="Top word"
              value={data.bestWord?.toUpperCase() ?? "—"}
              detail={`${data.bestWordPoints} ${data.bestWordPoints === 1 ? "point" : "points"}`}
            />
            <LedgerTile
              label="Average score"
              value={data.averageScore}
              detail="points per game"
            />
          </div>
        ) : (
          <section
            className="border-y-2 border-dashed border-[#d9c4b7] bg-[#f8efdf] px-4 py-4 text-center"
            aria-label="Ledger status"
          >
            <h2 className="mt-1 font-serif text-lg font-semibold text-plum">
              Your record is ready for its first entry
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-[#624c59]">
              Finish a game and your deliveries, discoveries, and best moments
              will be gathered here.
            </p>
          </section>
        )}

        <footer className="mt-5 flex justify-start">
          <button type="button" onClick={onBack} className="postcard-action">
            <span aria-hidden="true">←</span> Back to the post office
          </button>
        </footer>
      </div>
    </article>
  );
};

export default PostmastersLedger;
