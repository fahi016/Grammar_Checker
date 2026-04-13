export default function SuggestionPopup({ suggestions, onApply }) {
  if (!suggestions?.length) {
    return (
      <div className="tooltip-popup rounded-2xl p-3 text-sm text-slate-100">
        No suggestions available.
      </div>
    );
  }

  return (
    <div className="tooltip-popup rounded-2xl p-3 text-sm text-slate-100">
      <div className="mb-2 font-semibold text-white">Suggestions</div>
      <div className="space-y-2">
        {suggestions.slice(0, 3).map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onApply(suggestion)}
            className="block w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-800"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
