import { useState } from "react";

const Instructions = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Game instructions"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#735066] font-serif text-sm font-bold normal-case tracking-normal transition-colors hover:bg-[#735066] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#735066]"
      >
        i
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#382331]/55 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="instructions-heading"
            className="instructions-modal-scrollbar max-h-[min(85vh,42rem)] w-full max-w-lg overflow-y-auto rounded-xl border border-[#dcccbf] bg-postcard-paper p-6 text-[#382331] shadow-2xl sm:p-8"
          >
            <h2
              id="instructions-heading"
              className="font-serif text-2xl font-semibold text-plum"
            >
              How to play?
            </h2>
            <p className="mt-3 text-sm leading-relaxed sm:text-base">
              Fill your parcel with words. The post leaves when the clock stops,
              and the highest score wins.
            </p>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed sm:text-base">
              <li>
                <strong>Open a route.</strong> Play solo, or share your route
                code so friends can play the same grid.
              </li>
              <li>
                <strong>Find the mail.</strong> Drag across neighbouring tiles,
                in any direction including diagonally, to spell a word.
              </li>
              <li>
                <strong>Pack your parcel.</strong> Words need 3+ letters. Each
                scores the sum of its English Scrabble letter values (ZIP = 10 +
                1 + 3 = 14).
              </li>
              <li>
                <strong>Beat the post.</strong> Play for the duration chosen in
                route settings. When time is up, your parcel is sent and the
                scores are compared.
              </li>
            </ol>
          </section>
        </div>
      )}
    </>
  );
};

export default Instructions;
