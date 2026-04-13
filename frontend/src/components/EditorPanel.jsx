import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import FileUpload from "./FileUpload";

export default function EditorPanel({
  text,
  onTextChange,
  onCheck,
  onClear,
  onUpload,
  loading,
  errors,
}) {
  const editorRef = useRef(null);
  const decorationsRef = useRef([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  function handleEditorMount(editor) {
    editorRef.current = editor;
  }

  useEffect(() => {
    if (!editorRef.current) {
      return;
    }
    const model = editorRef.current.getModel();
    if (!model) {
      return;
    }

    const newDecorations = errors.map((error) => {
      const startPosition = model.getPositionAt(error.char_start);
      const endPosition = model.getPositionAt(error.char_end);
      return {
        range: {
          startLineNumber: startPosition.lineNumber,
          startColumn: startPosition.column,
          endLineNumber: endPosition.lineNumber,
          endColumn: endPosition.column,
        },
        options: {
          inlineClassName:
            error.type === "spelling"
              ? "monaco-decoration-spelling"
              : "monaco-decoration-grammar",
          hoverMessage: [
            {
              value: `**${error.type.toUpperCase()}**  
${error.message}  
Suggestions: ${error.suggestions.slice(0, 3).join(", ")}`,
            },
          ],
        },
      };
    });

    decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, newDecorations);
  }, [errors]);

  return (
    <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-950 p-4 shadow-xl shadow-slate-950/30 md:p-6">
      <div className="flex flex-col gap-4 rounded-3xl bg-slate-900 p-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">Editor</h1>
          <p className="text-sm text-slate-400">Write or upload English text to analyze spelling and grammar.</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCheck}
            className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
          >
            {loading ? "Checking..." : "Check Text"}
          </button>
          <button
            type="button"
            onClick={() => setIsUploadOpen((current) => !current)}
            className="rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-cyan-400"
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-red-400"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-2">
          <Editor
            height="420px"
            defaultLanguage="english"
            theme="vs-dark"
            value={text}
            onChange={(value) => onTextChange(value || "")}
            onMount={handleEditorMount}
            options={{ fontSize: 14, wordWrap: "on", minimap: { enabled: false } }}
          />
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-slate-900 px-4 py-3 text-sm text-slate-400">
          <span>Word count: {wordCount}</span>
          <span>Errors detected: {errors.length}</span>
        </div>
      </div>

      {isUploadOpen ? <FileUpload onUpload={onUpload} loading={loading} /> : null}
    </div>
  );
}
