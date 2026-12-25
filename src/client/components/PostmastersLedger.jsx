import "./postcard.css";

const PostmastersLedger = ({ onBack }) => (
  <article className="postcard w-full" aria-labelledby="ledger-heading">
    <div className="px-4 pb-5 pt-4 sm:px-7 sm:pb-6">
      <header className="flex items-baseline justify-between gap-3 border-b border-[#dcccbf] pb-2 font-mono text-xs text-[#735066]">
        <span className="font-semibold uppercase tracking-widest">
          WordVault Post Office
        </span>
        <span className="shrink-0 text-right">PERSONAL RECORD</span>
      </header>

      <div className="my-5 flex items-center justify-between gap-3 sm:gap-5">
        <div className="min-w-0">
          <h1
            id="ledger-heading"
            className="mt-1 break-words font-serif text-3xl italic leading-tight text-plum sm:text-4xl"
          >
            Your Ledger
          </h1>
        </div>
        <span
          aria-hidden="true"
          className="postcard-stamp w-20 shrink-0 sm:w-24"
        />
      </div>

      <section
        className="mb-5 border-y-2 border-dashed border-[#d9c4b7] bg-[#f8efdf] px-4 py-4 text-center sm:px-6"
        aria-label="Ledger status"
      >
        <h2 className="mt-1 font-serif text-lg font-semibold text-plum">
          Your record is ready for its first entry
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-[#624c59]">
          Finish a solo game and your deliveries, discoveries, and best moments
          will be gathered here.
        </p>
      </section>

      <footer className="mt-5 flex justify-start">
        <button type="button" onClick={onBack} className="postcard-action">
          <span aria-hidden="true">←</span> Back to the post office
        </button>
      </footer>
    </div>
  </article>
);

export default PostmastersLedger;
