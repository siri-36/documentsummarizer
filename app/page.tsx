"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [length, setLength] = useState<string>("medium");
  const [loading, setLoading] = useState<boolean>(false);
  const [summary, setSummary] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [dragActive, setDragActive] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return setError("Please select a file to upload.");

    setLoading(true);
    setError("");
    setSummary("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("length", length);

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate summary.");

      setSummary(data.summary);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      setFile(e.dataTransfer.files[0]);
      setError("");
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans ${
        darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-30 ${
            darkMode ? "bg-indigo-600" : "bg-blue-300"
          }`}
        />
        <div
          className={`absolute top-1/2 -right-40 w-96 h-96 rounded-full blur-3xl opacity-20 ${
            darkMode ? "bg-purple-600" : "bg-indigo-200"
          }`}
        />
      </div>

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-10 space-y-8">
        <header className="flex justify-between items-center pb-6 border-b border-slate-200/40 dark:border-slate-800/60 backdrop-blur-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/30">
              ⚡
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">DocuMind AI</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Document Parsing & Analytics
              </p>
            </div>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-2 shadow-sm ${
              darkMode
                ? "bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <span>{darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}</span>
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleSubmit}
              className={`p-6 rounded-2xl border backdrop-blur-xl transition-all shadow-xl space-y-5 ${
                darkMode
                  ? "bg-slate-900/80 border-slate-800"
                  : "bg-white/90 border-slate-200"
              }`}
            >
              <h2 className="text-base font-semibold border-b pb-3 border-slate-200/50 dark:border-slate-800">
                Upload Target
              </h2>

              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                  dragActive
                    ? "border-blue-500 bg-blue-500/10"
                    : darkMode
                    ? "border-slate-800 hover:border-slate-700 bg-slate-950/40"
                    : "border-slate-300 hover:border-slate-400 bg-slate-50"
                }`}
              >
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setFile(e.target.files[0]);
                      setError("");
                    }
                  }}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                />
                <div className="space-y-2 pointer-events-none">
                  <div className="mx-auto w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold">
                    📁
                  </div>
                  <p className="text-xs font-medium">
                    {file ? (
                      <span className="text-blue-500 font-semibold">{file.name}</span>
                    ) : (
                      "Drag & drop PDF or image here, or click to browse"
                    )}
                  </p>
                  <p className="text-[10px] text-slate-400">PDF, PNG, JPG (Max 10MB)</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2 text-slate-500 dark:text-slate-400">
                  Target Detail Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["short", "medium", "long"].map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setLength(type)}
                      className={`py-2 text-xs font-semibold capitalize rounded-lg border transition ${
                        length === type
                          ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20"
                          : darkMode
                          ? "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                          : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-xs tracking-wide shadow-lg shadow-blue-500/25 transition disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Processing document...</span>
                  </>
                ) : (
                  <span>Process & Summarize Document</span>
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <div
              className={`h-full min-h-[380px] p-6 rounded-2xl border backdrop-blur-xl transition-all shadow-xl flex flex-col ${
                darkMode
                  ? "bg-slate-900/80 border-slate-800 text-slate-200"
                  : "bg-white/90 border-slate-200 text-slate-800"
              }`}
            >
              <h2 className="text-base font-semibold border-b pb-3 border-slate-200/50 dark:border-slate-800 flex justify-between items-center">
                <span>Output Insights</span>
                {summary && (
                  <span className="text-[10px] bg-green-500/10 text-green-500 px-2.5 py-1 rounded-full font-bold">
                    Completed
                  </span>
                )}
              </h2>

              <div className="flex-1 mt-4">
                {error && (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs leading-relaxed">
                    <strong>Error:</strong> {error}
                  </div>
                )}

                {summary ? (
                  <div className="space-y-3 text-xs leading-relaxed">
                    <ReactMarkdown
                      components={{
                        h1: ({ node, ...props }) => (
                          <h1 className="text-lg font-bold text-blue-500 mt-4 mb-2" {...props} />
                        ),
                        h2: ({ node, ...props }) => (
                          <h2 className="text-base font-semibold text-indigo-400 mt-3 mb-1" {...props} />
                        ),
                        h3: ({ node, ...props }) => (
                          <h3 className="text-sm font-semibold text-slate-400 mt-2 mb-1" {...props} />
                        ),
                        ul: ({ node, ...props }) => (
                          <ul className="list-disc list-inside space-y-1 my-2" {...props} />
                        ),
                        ol: ({ node, ...props }) => (
                          <ol className="list-decimal list-inside space-y-1 my-2" {...props} />
                        ),
                        li: ({ node, ...props }) => <li className="ml-2" {...props} />,
                        p: ({ node, ...props }) => <p className="my-1" {...props} />,
                        hr: () => <hr className="my-4 border-slate-700/60" />,
                      }}
                    >
                      {summary}
                    </ReactMarkdown>
                  </div>
                ) : !error ? (
                  <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center text-slate-400 space-y-2">
                    <div className="text-3xl opacity-40">📄</div>
                    <p className="text-xs">No document parsed yet.</p>
                    <p className="text-[10px] text-slate-500">
                      Upload a file on the left to begin.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}