// src/features/contractors/components/ImportExcel.tsx
"use client"; // Ensure this is present at the top

import { useState } from "react";
import * as XLSX from "xlsx";

interface ImportExcelProps { 
  onSuccess?: () => void 
}

export default function ImportExcel({ onSuccess }: ImportExcelProps) {
  const [file, setFile] = useState<File | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setCount(null);
    setError(null); // Clear previous errors when a new file is selected
  };

  const handleImport = async () => {
    setError(null);
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setIsUploading(true);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const preferred = ["MAIN LIST 2025", "MASTER LIST 2024"];
      const sheetName = preferred.find((n) => wb.SheetNames.includes(n)) ?? wb.SheetNames[0];
      const sheet = wb.Sheets[sheetName];

      // AoA: rows = [ ["DCCI MEMBERSHIP ...", "", ...], ["Name","Gender","ID",...], ["John", "M", "A123", ...], ... ]
      const rows = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, raw: true, defval: "" });

      setCount(rows.length);

      const res = await fetch("/api/contractors/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rows), // send AoA directly
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Import failed due to server error.");
      }

      const json = await res.json();
      alert(`Imported ${json.imported} rows successfully!`);
      setFile(null);
      onSuccess?.(); // Call the parent's success handler to close the dialog
    } catch (err: any) {
      console.error("Import error:", err);
      setError(err.message || "An unexpected error occurred during import.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full max-w-full"> {/* Ensure full width within dialog */}
      <div className="space-y-4">
        <div>
          <label htmlFor="excel-file" className="block text-sm font-medium mb-1">
            Select Excel File
          </label>
          <input 
            id="excel-file"
            type="file" 
            accept=".xlsx,.xls" 
            onChange={handleFile} 
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-lg file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100
              border border-gray-300 rounded-lg px-3 py-2
              focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition
              bg-white text-gray-900" 
          />
        </div>
        
        {error && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {count !== null && (
          <p className="text-sm text-gray-300">Parsed rows: {count}</p> 
        )}
        
        <div className="flex justify-end">
          <button
            onClick={handleImport}
            disabled={!file || isUploading}
            className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50 hover:bg-green-700 transition-colors"
          >
            {isUploading ? "Importing..." : "Import"}
          </button>
        </div>
      </div>
    </div>
  );
}