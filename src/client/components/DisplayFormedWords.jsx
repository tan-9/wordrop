import { useEffect, useState } from "react";
import { useGame } from "../context/GameContext.jsx";

const DisplayFormedWords = () => {
  const { validWords, totalScore, scoreAward } = useGame();
  const [visibleAward, setVisibleAward] = useState(null);

  useEffect(() => {
    if (!scoreAward) return;
    setVisibleAward(scoreAward);
    const timeout = setTimeout(() => setVisibleAward(null), 1100);
    return () => clearTimeout(timeout);
  }, [scoreAward]);

  return (
    <section
      className="relative w-full self-start font-mono text-sm tabular-nums"
      aria-labelledby="mail-bag-heading"
    >
      {visibleAward && (
        <div className="pointer-events-none absolute inset-x-0 -top-8 z-10 flex justify-center">
          <span
            key={visibleAward.id}
            className="score-award rounded-md border border-[#b48c9a] bg-postcard-paper px-2.5 py-1 font-mono text-sm font-bold text-plum shadow-md"
            aria-live="polite"
          >
            +{visibleAward.amount} pts
          </span>
        </div>
      )}
      <header className="mb-3 flex min-h-10 items-center justify-between gap-2 border-b border-[#abc5af] pb-2">
        <h2
          id="mail-bag-heading"
          className="whitespace-nowrap font-serif text-lg font-semibold leading-none text-plum"
        >
          Mail Bag
        </h2>
        <p className="shrink-0 whitespace-nowrap rounded border border-[#c4d5c3] bg-white/75 px-2.5 py-1 font-mono text-xs text-plum">
          Score{" "}
          <strong className="ml-1 text-sm tabular-nums">{totalScore}</strong>
        </p>
      </header>

      {validWords.length ? (
        <ul className="flex max-h-72 flex-col gap-1.5 overflow-y-auto pr-1">
          {validWords.map(({ word, score }) => (
            <li
              key={word}
              className="flex min-h-9 items-center justify-between gap-3 rounded border border-[#d3dfd1] bg-white/65 px-3 py-1.5"
            >
              <span className="min-w-0 break-all font-semibold uppercase tracking-wider text-plum">
                {word}
              </span>
              <span className="shrink-0 font-semibold text-[#506c55]">
                {score} {score === 1 ? "pt" : "pts"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded border border-dashed border-[#b9cdb9] bg-white/40 px-3 py-3 text-center">
          <p className="text-xs leading-relaxed text-[#647b68]">
            Words you find will appear here.
          </p>
        </div>
      )}
    </section>
  );
};

export default DisplayFormedWords;
