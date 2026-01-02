import React, { useRef, useState } from 'react';
import { DataRow } from '../App';
import './FileUpload.css';
import * as dfd from "danfojs";
import { profileDataset } from '../services/profiler';

interface FileUploadProps {
  onDataLoaded: (data: DataRow[], columns: string[], profile: any) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleFileSelect = async (file: File) => {
    setError('');
    setLoading(true);

    try {
      let parsedData: any;
      let df: dfd.DataFrame;

      if(file.name.endsWith('.csv')){
        df = await dfd.readCSV(file);
        parsedData = await dfd.toJSON(df);
      } else if(file.name.endsWith('.json')){
        const text = await file.text()
        const json = JSON.parse(text);
        if (Array.isArray(json)) {
          parsedData = json
        } else if (json.data && Array.isArray(json.data)) {
          parsedData = json.data;
        } else {
          throw new Error('Invalid JSON format. Expected an array or object with a "data" array.');
        }
        df = await new dfd.DataFrame(parsedData)
      } else {
        throw new Error('Unsupported file type. Please upload a CSV or JSON file.');
      }

      const columns = df.columns;
      const profile = await profileDataset(df);
      onDataLoaded(parsedData, columns, profile);
    } catch (err: any) {
      setError(err.message || 'Failed to parse file');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  return (
    <div className="file-upload-container">
      <div
        className="file-upload-area"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="file-upload-content">
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <h2>Upload Your Data File</h2>
          <p>Drag and drop a CSV or JSON file here, or click to browse</p>
          <button
            className="btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Select File'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json"
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
          />
        </div>
      </div>
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default FileUpload;

