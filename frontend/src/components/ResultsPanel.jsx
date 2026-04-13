import ErrorBadge from "./ErrorBadge";
import Editor from "@monaco-editor/react";

export default function ResultsPanel({ results, onApplySuggestion, loading }) {
  return (
    <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-950 p-4 shadow-xl shadow-slate-950/30 md:p-6">
      <div className="rounded-3xl bg-slate-900 p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-950 p-4 text-center">
            <p className="text-xs uppercase tracking-widest text-slate-400">Total Errors</p>
            <p className="mt-2 text-3xl font-semibold text-slate-100">{results?.total_errors ?? 0}</p>
          </div>
          <div className="rounded-2xl bg-slate-950 p-4 text-center">
            <p className="text-xs uppercase tracking-widest text-slate-400">Spelling</p>
            <p className="mt-2 text-3xl font-semibold text-rose-400">{results?.spelling_errors ?? 0}</p>
          </div>
          <div className="rounded-2xl bg-slate-950 p-4 text-center">
            <p className="text-xs uppercase tracking-widest text-slate-400">Grammar</p>
            <p className="mt-2 text-3xl font-semibold text-amber-400">{results?.grammar_errors ?? 0}</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 p-4">
        <h2 className="text-lg font-semibold text-slate-100">Error List</h2>
        <div className="mt-4 space-y-4 max-h-[340px] overflow-auto pr-2">
          {loading ? (
            <div className="py-20 text-center text-slate-400">Analyzing text...</div>
          ) : results?.errors?.length ? (
            results.errors.map((error) => (
              <div key={error.id} className="rounded-3xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-100">{error.word}</p>
                    <p className="text-sm text-slate-400">Line {error.line}</p>
                  </div>
                  <ErrorBadge type={error.type} />
                </div>
                <p className="mt-3 text-sm text-slate-300">{error.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {error.suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => onApplySuggestion(error, suggestion)}
                      className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-sm text-slate-200 transition hover:border-cyan-400"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950 p-8 text-center text-slate-500">
              No errors found. Enter text or upload a file to begin analysis.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 p-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-100">Corrected Text</h2>
          <span className="text-sm text-slate-400">Auto-applied suggestions shown below.</span>
        </div>
        <div className="mt-4 rounded-3xl border border-slate-800 bg-slate-950 p-2">
          <Editor
            height="340px"
            defaultLanguage="text"
            theme="vs-dark"
            value={results?.corrected_text || ""}
            options={{ readOnly: true, minimap: { enabled: false }, lineNumbers: "on" }}
          />
        </div>
      </div>
    </div>
  );
}
