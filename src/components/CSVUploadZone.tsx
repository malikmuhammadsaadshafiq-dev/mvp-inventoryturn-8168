'use client';

import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CSVUploadZoneProps {
  onDataParsed: (data: any[]) => void;
  onError: (message: string) => void;
}

export function CSVUploadZone({ onDataParsed, onError }: CSVUploadZoneProps) {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const parseCSV = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) throw new Error('CSV must have headers and at least one data row');
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const values = [];
      let current = '';
      let inQuotes = false;
      
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim());
      
      const obj: any = {};
      headers.forEach((h, idx) => {
        obj[h] = values[idx] || '';
      });
      data.push(obj);
    }
    return data;
  };

  const handleFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      onError('File size must be less than 5MB');
      return;
    }
    if (!file.name.endsWith('.csv')) {
      onError('Please upload a CSV file');
      return;
    }
    
    setFileName(file.name);
    setParsing(true);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const data = parseCSV(text);
        onDataParsed(data);
        setParsing(false);
      } catch (err) {
        onError('Failed to parse CSV: ' + (err as Error).message);
        setFileName(null);
        setParsing(false);
      }
    };
    reader.onerror = () => {
      onError('Failed to read file');
      setParsing(false);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      className={cn(
        'relative border-2 border-dashed rounded-xl p-8 transition-all duration-150',
        dragActive 
          ? 'border-[#f472b6] bg-[#f472b6]/10' 
          : 'border-white/20 bg-white/[0.03] hover:border-white/40',
        parsing && 'opacity-50 pointer-events-none'
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        onChange={handleChange}
        className="hidden"
        id="csv-input"
      />
      
      <div className="flex flex-col items-center justify-center text-center">
        {fileName ? (
          <div className="flex items-center gap-2 text-white">
            <FileSpreadsheet className="w-5 h-5 text-[#f472b6]" />
            <span className="text-sm font-medium">{fileName}</span>
            <button
              onClick={() => { setFileName(null); if (inputRef.current) inputRef.current.value = ''; }}
              className="p-1 hover:bg-white/10 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <Upload className="w-8 h-8 text-white/40 mb-3" />
            <label htmlFor="csv-input" className="cursor-pointer">
              <span className="text-[#f472b6] font-medium hover:underline">Click to upload</span>
              <span className="text-white/60 ml-1">or drag and drop</span>
            </label>
            <p className="text-xs text-white/40 mt-2">CSV files only (max 5MB)</p>
            <p className="text-xs text-white/30 mt-1">Expected: SKU, Name, Category, CurrentStock, UnitCost, SalesVelocity, LeadTime, LastSaleDate, Supplier</p>
          </>
        )}
        {parsing && (
          <div className="mt-4 flex items-center gap-2 text-sm text-white/60">
            <div className="w-4 h-4 border-2 border-white/30 border-t-[#f472b6] rounded-full animate-spin" />
            Parsing CSV...
          </div>
        )}
      </div>
    </div>
  );
}