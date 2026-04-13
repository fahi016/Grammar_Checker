import { useMemo, useState } from "react";
import EditorPanel from "./components/EditorPanel";
import ResultsPanel from "./components/ResultsPanel";
import { checkText, checkFile } from "./api/checker";

export default function App() {
  const [text, setText] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [darkMode, setDarkMode] = useState(true);

  const wordCount = useMemo(() => text.trim().split(/\s+/).filter(Boolean).length, [text]);

  async function handleCheck() {
    setLoading(true);
    setToast("");
    try {
      const response = await checkText(text);
      setResults(response);
    } catch (error) {
      setToast(error?.response?.data?.detail || error.message || "Unable to analyze text.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(file) {
    setLoading(true);
    setToast("");
    try {
      const response = await checkFile(file);
      setText(response.corrected_text || "");
      setResults(response);
    } catch (error) {
      setToast(error?.response?.data?.detail || error.message || "File upload failed.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setText("");
    setResults(null);
    setToast("");
  }

  async function handleApplySuggestion(error, suggestion) {
    if (!error) {
      return;
    }

    const nextText = `${text.slice(0, error.char_start)}${suggestion}${text.slice(error.char_end)}`;
    setText(nextText);

    setLoading(true);
    setToast("");
    try {
      const response = await checkText(nextText);
      setResults(response);
    } catch (error) {
      setToast(error?.response?.data?.detail || error.message || "Unable to refresh results.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={darkMode ? "min-h-screen bg-slate-950 text-slate-100" : "min-h-screen bg-slate-100 text-slate-950"}>
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Compiler-Based Checker</p>
            <h1 className="mt-3 text-3xl font-semibold">English Spelling & Grammar Checker</h1>
          </div>
          <button
            type="button"
            onClick={() => setDarkMode((current) => !current)}
            className="rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-cyan-400"
          >
            Toggle {darkMode ? "Light" : "Dark"}
          </button>
        </div>

        {toast ? (
          <div className="mb-4 rounded-3xl border border-rose-500 bg-rose-950/80 p-4 text-sm text-rose-100">
            {toast}
          </div>
        ) : null}

        <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <EditorPanel
            text={text}
            onTextChange={setText}
            onCheck={handleCheck}
            onClear={handleClear}
            onUpload={handleUpload}
            loading={loading}
            errors={results?.errors || []}
          />
          <ResultsPanel results={results} onApplySuggestion={handleApplySuggestion} loading={loading} />
        </div>

        <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
          <p>
            Word count: <span className="font-semibold text-slate-100">{wordCount}</span>
          </p>
          <p className="mt-2">Use the editor to type or paste text, then click <strong>Check Text</strong> to run the pipeline. Upload a file to parse it automatically.</p>
        </div>
      </div>
    </div>
  );
}
