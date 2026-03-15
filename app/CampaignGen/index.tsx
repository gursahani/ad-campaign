"use client";
import React, { useState } from "react";

export default function CampaignGen() {
  const [campaignFile, setCampaignFile] = useState<File | null>(null);
  const [assetFiles, setAssetFiles] = useState<File[]>([]);
  const [showAssetUpload, setShowAssetUpload] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<Array<{ ratio: string; imageUrl: string; message: string }>>([]);
  const [generationTimestamp, setGenerationTimestamp] = useState<number | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    const formData = new FormData();
    setGenerationTimestamp(null);
    if (campaignFile) formData.append("config", campaignFile);
    assetFiles.forEach((file) => {
      formData.append("assets", file);
    });

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (data.results) {
        setResults(data.results);
      }
      if (data.timestamp) {
        setGenerationTimestamp(data.timestamp);
      }
    } catch (error) {
      console.error("Error generating campaign:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <h1 className="max-w-xs text-center text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
        Campaign Generator
      </h1>
      <div className="grid w-full grid-cols-2 gap-4">
        <div className="h-auto rounded-lg bg-zinc-100 p-4 dark:bg-zinc-900">
            Upload a json or yaml file with the following fields:
            <ul className="list-disc pl-4">
                <li>products: atleast two different products</li>
                <li>target_region: target region/market</li>
                <li>target_audience: target audience</li>
                <li>campaign_message: campaign message</li>
            </ul>
            <input
              type="file"
              accept=".json,.yaml,.yml"
              required
              onChange={(e) => setCampaignFile(e.target.files?.[0] || null)}
              className="mt-4 block w-full text-sm text-zinc-500 file:mr-4 file:rounded-full file:border-0 file:bg-zinc-200 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-zinc-700 hover:file:bg-zinc-300 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-200 dark:hover:file:bg-zinc-700"
            />
        </div>
        <div className="h-auto rounded-lg bg-zinc-100 p-4 dark:bg-zinc-900">
            Upload optional assets for the campaign. 
            <br />
            ({assetFiles.length} files uploaded)
            <ul className="list-disc pl-4">
              {assetFiles.map((file, index) => (
                <li key={index}>
                  <div className="flex items-center gap-2">
                    <span>{file.name}</span>
                    <button
                      type="button"
                      onClick={() => setAssetFiles((prev) => prev.filter((_, i) => i !== index))}
                      className="text-xs text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {showAssetUpload && (
              <input
                type="file"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    setAssetFiles((prev) => [...prev, e.target.files[0]]);
                    setShowAssetUpload(false);
                  }
                }}
                className="mt-4 block w-full text-sm text-zinc-500 file:mr-4 file:rounded-full file:border-0 file:bg-zinc-200 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-zinc-700 hover:file:bg-zinc-300 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-200 dark:hover:file:bg-zinc-700"
              />
            )}
            {!showAssetUpload && <button onClick={() => setShowAssetUpload(true)} className="mt-4 text-sm font-semibold text-blue-500 hover:text-blue-700">Upload another file</button>}
        </div>
      </div>
      <button
        type="submit"
        onClick={handleGenerate}
        disabled={isLoading || !campaignFile}
        className="mt-4 rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {isLoading ? "Generating..." : "Generate Campaign Post"}
      </button>

      {results.length > 0 && (
        <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-3">
          {results.map((post, index) => (
            <div key={index} className="flex flex-col items-center gap-2 rounded-lg border p-4 dark:border-zinc-800">
              <span className="font-semibold">{post.ratio}</span>
              <div className="relative w-full overflow-hidden rounded bg-zinc-100 dark:bg-zinc-900">
                <img src={post.imageUrl} alt={`Campaign ${post.ratio}`} className="h-auto w-full object-cover" />
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{post.message}</p>
              <a
                href={post.imageUrl}
                download={generationTimestamp ? `${generationTimestamp}-${post.ratio}.png` : true}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 rounded-md bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              >
                Download
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}