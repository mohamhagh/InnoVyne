import { useState, useRef, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import DataTable from './components/DataTable';
import AIAssistant from './components/AIAssistant';
import SummaryPanel from './components/SummaryPanel';
import './App.css';
import { Summary, analyzeData } from './services/aiService';
import { profileDataset } from './services/profiler';
import * as dfd from "danfojs";

export interface DataRow {
  [key: string]: string | number;
}

function App() {
  const [data, setData] = useState<DataRow[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [aiSummary, setAiSummary] = useState<Summary | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const dataSnapshotRef = useRef<string>('');
  const [questions, setQuestions] = useState<string[]>([]);
  const handleDataLoaded = (loadedData: DataRow[], loadedColumns: string[], loadedProfile: any) => {
    setData(loadedData);
    setColumns(loadedColumns);
    setAiSummary(null);
    setProfile(loadedProfile);
    dataSnapshotRef.current = JSON.stringify(loadedData);
  };

  const handleDataUpdate = async (updatedData: DataRow[]) => {
    setData(updatedData);
    const df = new dfd.DataFrame(updatedData);
    const newProfile = await profileDataset(df);
    setProfile(newProfile);
  };


  // Check if data has changed since summary was generated
  const hasDataChanged = () => {
    if (!aiSummary) return true;
    const currentDataString = JSON.stringify(data);
    return currentDataString !== dataSnapshotRef.current;
  };

  const handleGenerateSummary = async () => {
    if (!profile) return;
    setAiSummary(null);
    setIsGeneratingSummary(true);
    try {
      const { Questions, ...summary } = await analyzeData(profile);
      setAiSummary(summary);
      setQuestions(Questions);
      dataSnapshotRef.current = JSON.stringify(data);
    } catch (error: any) {
      console.error('Error generating summary:', error);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  // Update profile when data changes (for regenerating summary)
  useEffect(() => {
    if (data.length > 0 && profile) {
      // TODO: Move the profile update logic here
    }
  }, [data, profile]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>InnoVyne - Interactive Data Table</h1>
        <p>Upload, analyze, and edit your data with AI assistance</p>
      </header>

      <main className="app-main">
        {data.length === 0 ? (
          <FileUpload onDataLoaded={handleDataLoaded} />
        ) : (
          <div className="app-content">
            <div className="data-section">
              <SummaryPanel summary={aiSummary} />
              <div className="section-header">
                <h2>Data Table</h2>
                <div className="section-header-actions">
                  {(hasDataChanged() || !aiSummary) && (
                    <button
                      className="btn btn-primary"
                      onClick={handleGenerateSummary}
                      disabled={isGeneratingSummary}
                    >
                      {isGeneratingSummary ? 'Generating Summary...' : 'Generate Summary'}
                    </button>
                  )}
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setData([]);
                      setColumns([]);
                      setAiSummary(null);
                      dataSnapshotRef.current = '';
                    }}
                  >
                    Upload New File
                  </button>
                </div>
              </div>
              <DataTable
                data={data}
                columns={columns}
                onDataUpdate={handleDataUpdate}
              />
            </div>

            <div className="ai-section">
              <AIAssistant profile={profile} questions={questions} />
            </div>
          </div>
        )}
      </main>

      {data.length > 0 && (
        <footer className="app-footer">
          <button
            className="btn btn-primary"
            onClick={() => {
              const csv = convertToCSV(data, columns);
              const blob = new Blob([csv], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'data.csv';
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download as CSV
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              const json = JSON.stringify({ data, columns, aiSummary }, null, 2);
              const blob = new Blob([json], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'data.json';
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download as JSON (with AI Summary)
          </button>
        </footer>
      )}
    </div>
  );
}

function convertToCSV(data: DataRow[], columns: string[]): string {
  const header = columns.join(',');
  const rows = data.map(row =>
    columns.map(col => {
      const value = row[col];
      if (value === null || value === undefined) return '';
      const stringValue = String(value);
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    }).join(',')
  );
  return [header, ...rows].join('\n');
}

export default App;