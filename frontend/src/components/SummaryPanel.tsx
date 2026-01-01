import React, { useState } from 'react';
import './SummaryPanel.css';
import { Summary } from '../services/aiService';

interface SummaryPanelProps {
  summary: Summary | null;
}

const SummaryPanel: React.FC<SummaryPanelProps> = ({ summary }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!summary) {
    return null;
  }
  const summaryKeys = Object.keys(summary);
  return (
    <div className="summary-panel">
      <div 
        className="summary-panel-header"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3>Data Summary</h3>
        <span className="summary-toggle">
          {isExpanded ? '▼' : '▶'}
        </span>
      </div>
      {isExpanded && (
        <div className="summary-panel-content">
          {summaryKeys.map((item, summaryKeyIndex) => {
            return <React.Fragment key={summaryKeyIndex}>
              <b key={summaryKeyIndex}>{item}:</b>
              <ul key={item}>
                {summary[item as keyof Summary].map((item: string, index: number) => <li key={index}>{item}</li>)}
              </ul>
            </React.Fragment>
          })}
        </div>
      )}
    </div>
  );
};

export default SummaryPanel;

