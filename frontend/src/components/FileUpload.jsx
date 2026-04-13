import { useState } from "react";

const ACCEPTED_TYPES = [".txt", ".docx", ".pdf"];

export default function FileUpload({ onUpload, loading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  function handleFiles(files) {
    const file = files?.[0];
    if (!file) return;
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!ACCEPTED_TYPES.includes(extension)) {
      alert("Unsupported file type. Use .txt, .docx, or .pdf.");
      return;
    }
    setSelectedFile(file);
  }

  function handleChange(event) {
    handleFiles(event.target.files);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragActive(false);
    handleFiles(event.dataTransfer.files);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!selectedFile) {
      alert("Please choose a file before uploading.");
      return;
    }
    onUpload(selectedFile);
  }

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
      <div
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragActive ? "border-cyan-400 bg-slate-800" : "border-slate-700 bg-slate-950"
        }`}
        onDragEnter={() => setDragActive(true)}
        onDragLeave={() => setDragActive(false)}
        onDragOver={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDrop={handleDrop}
      >
        <p className="text-sm text-slate-400">Drag and drop a file here</p>
        <p className="mt-2 text-base text-slate-200">or click to select a file</p>
        <input
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={handleChange}
          id="file-upload-input"
        />
        <label htmlFor="file-upload-input" className="mt-4 inline-flex cursor-pointer rounded-full bg-slate-700 px-4 py-2 text-sm font-medium text-white">
          Choose file
        </label>
      </div>

      {selectedFile ? (
        <div className="mt-4 rounded-xl bg-slate-950 p-4 text-left text-sm text-slate-300">
          <p className="font-semibold text-slate-100">Selected file</p>
          <p>{selectedFile.name}</p>
          <p>{(selectedFile.size / 1024).toFixed(1)} KB</p>
        </div>
      ) : null}

      <button
        type="button"
        disabled={loading}
        onClick={handleSubmit}
        className="mt-4 w-full rounded-full bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Uploading..." : "Upload File"}
      </button>
    </div>
  );
}
