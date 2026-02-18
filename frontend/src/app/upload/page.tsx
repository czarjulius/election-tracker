"use client";

import { useState, useCallback } from "react";
import { uploadFile } from "@/lib/api";
import { UploadResponse } from "@/types/api";

export default function UploadPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<UploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = useCallback(async (file: File) => {
    setUploading(true);
    setResult(null);
    setError(null);

    try {
      const response = await uploadFile(file);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleUpload(files[0]);
      }
    },
    [handleUpload]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleUpload(files[0]);
      }
    },
    [handleUpload]
  );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Upload Results</h1>
        <p className="text-gray-400">
          Upload election result files to update the system
        </p>
      </div>

      {/* Drop Zone */}
      <div
        className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
          isDragging
            ? "border-cyan-500 bg-cyan-500/10"
            : "border-white/20 bg-white/5 hover:border-white/40"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        {uploading ? (
          <div>
            <div className="w-12 h-12 border-4 border-white/10 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Processing file...</p>
          </div>
        ) : (
          <>
            <div className="text-5xl mb-4">📄</div>
            <p className="text-gray-300 text-lg mb-4">
              Drag and drop your results file here
            </p>
            <p className="text-gray-500 mb-6">or</p>
            <label className="inline-block px-6 py-3 bg-gradient-to-r from-cyan-500 to-teal-500 text-gray-900 rounded-lg font-semibold cursor-pointer hover:opacity-90 transition-opacity">
              Choose File
              <input
                type="file"
                accept=".txt"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
            <p className="text-gray-500 text-sm mt-4">
              Accepts .txt files with election results
            </p>
          </>
        )}
      </div>

      {/* Success Result */}
      {result && result.success && (
        <div className="mt-6 p-6 bg-green-500/10 border border-green-500/30 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">✓</span>
            <h3 className="text-lg font-semibold text-green-400">
              Upload Successful
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-black/20 rounded-lg p-3">
              <p className="text-gray-400">Processed</p>
              <p className="text-xl font-bold text-white">
                {result.stats.validResults}
              </p>
            </div>
            <div className="bg-black/20 rounded-lg p-3">
              <p className="text-gray-400">Created</p>
              <p className="text-xl font-bold text-green-400">
                {result.stats.constituenciesCreated}
              </p>
            </div>
            <div className="bg-black/20 rounded-lg p-3">
              <p className="text-gray-400">Updated</p>
              <p className="text-xl font-bold text-cyan-400">
                {result.stats.constituenciesUpdated}
              </p>
            </div>
            <div className="bg-black/20 rounded-lg p-3">
              <p className="text-gray-400">Parse Errors</p>
              <p
                className={`text-xl font-bold ${
                  result.stats.parseErrors > 0
                    ? "text-yellow-400"
                    : "text-gray-500"
                }`}
              >
                {result.stats.parseErrors}
              </p>
            </div>
          </div>

          {result.errors && result.errors.length > 0 && (
            <div className="mt-4 p-3 bg-yellow-500/10 rounded-lg">
              <p className="text-yellow-400 text-sm font-medium mb-2">
                Warnings:
              </p>
              <ul className="text-sm text-gray-400 space-y-1">
                {result.errors.slice(0, 5).map((err, i) => (
                  <li key={i}>• {err}</li>
                ))}
                {result.errors.length > 5 && (
                  <li>• ...and {result.errors.length - 5} more</li>
                )}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Error Result */}
      {(error || (result && !result.success)) && (
        <div className="mt-6 p-6 bg-red-500/10 border border-red-500/30 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">✗</span>
            <h3 className="text-lg font-semibold text-red-400">Upload Failed</h3>
          </div>
          <p className="text-gray-400">
            {error || result?.message || "An error occurred"}
          </p>
        </div>
      )}

      {/* Info Section */}
      {/* <div className="mt-8 p-6 bg-white/5 rounded-xl">
        <h3 className="font-semibold mb-3">📝 Expected File Format</h3>
        <p className="text-gray-400 text-sm mb-3">
          Each line should contain a constituency name followed by pairs of vote
          counts and party codes:
        </p>
        <pre className="bg-black/30 p-3 rounded-lg text-xs text-gray-300 overflow-x-auto">
          Cambridge,9789,C,8708,L,410,LD,158,Ind{"\n"}
          Bedford,6643,C,5276,L,2049,LD,266,Ind
        </pre>
        <p className="text-gray-500 text-xs mt-3">
          Tip: Commas in constituency names can be escaped with \,
        </p>
      </div> */}
    </div>
  );
}
