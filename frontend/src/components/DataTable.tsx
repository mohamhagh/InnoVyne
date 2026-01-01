import React, { useState, useMemo, useEffect } from 'react';
import { DataRow } from '../App';
import './DataTable.css';

interface DataTableProps {
  data: DataRow[];
  columns: string[];
  onDataUpdate: (data: DataRow[]) => void;
}

const DataTable: React.FC<DataTableProps> = ({ data, columns, onDataUpdate }) => {
  const [filters, setFilters] = useState<{ [key: string]: string }>({});
  const [editingCell, setEditingCell] = useState<{ row: number; col: string } | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const filteredData = useMemo(() => {
    return data.map((row, originalIndex) => ({ row, originalIndex })).filter(({ row }) => {
      return columns.every(col => {
        const filterValue = filters[col]?.toLowerCase() || '';
        if (!filterValue) return true;
        const cellValue = String(row[col] || '').toLowerCase();
        return cellValue.includes(filterValue);
      });
    });
  }, [data, filters, columns]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = useMemo(() => {
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, startIndex, endIndex]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const handleFilterChange = (column: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [column]: value
    }));
  };

  const handleCellClick = (filteredIndex: number, column: string) => {
    const { originalIndex } = filteredData[filteredIndex];
    setEditingCell({ row: originalIndex, col: column });
    setEditValue(String(data[originalIndex][column] || ''));
  };

  const handleCellSave = () => {
    if (editingCell) {
      const newData = [...data];
      newData[editingCell.row] = {
        ...newData[editingCell.row],
        [editingCell.col]: editValue
      };
      onDataUpdate(newData);
      setEditingCell(null);
      setEditValue('');
    }
  };

  const handleCellCancel = () => {
    setEditingCell(null);
    setEditValue('');
  };

  const handleAddRow = () => {
    const newRow: DataRow = {};
    columns.forEach(col => {
      newRow[col] = '';
    });
    onDataUpdate([...data, newRow]);
  };

  const handleDeleteRow = (filteredIndex: number) => {
    const { originalIndex } = filteredData[filteredIndex];
    const newData = data.filter((_, idx) => idx !== originalIndex);
    onDataUpdate(newData);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when page size changes
  };

  return (
    <div className="data-table-container">
      <div className="table-controls">
        <button className="btn btn-primary" onClick={handleAddRow}>
          + Add New Row
        </button>
        <div className="table-controls-right">
          <div className="page-size-selector">
            <label htmlFor="page-size">Rows per page:</label>
            <select
              id="page-size"
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="page-size-select"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
          </div>
          <div className="row-count">
            Showing {filteredData.length === 0 ? 0 : startIndex + 1} - {Math.min(endIndex, filteredData.length)} of {filteredData.length} rows
            {filteredData.length !== data.length && ` (filtered from ${data.length} total)`}
          </div>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th className="action-col">Actions</th>
              {columns.map(col => (
                <th key={col}>
                  <div className="filter-header">
                    <span>{col}</span>
                    <input
                      type="text"
                      placeholder="Filter..."
                      value={filters[col] || ''}
                      onChange={(e) => handleFilterChange(col, e.target.value)}
                      className="filter-input"
                    />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="empty-message">
                  {filteredData.length === 0 
                    ? 'No data matches the current filters'
                    : 'No data on this page'}
                </td>
              </tr>
            ) : (
              paginatedData.map(({ row, originalIndex }, localIndex) => {
                const filteredIndex = startIndex + localIndex;
                return (
                <tr key={originalIndex}>
                  <td className="action-col">
                    <button
                      className="btn-delete"
                      onClick={() => handleDeleteRow(filteredIndex)}
                      title="Delete row"
                    >
                      ×
                    </button>
                  </td>
                  {columns.map(col => (
                    <td
                      key={col}
                      onClick={() => handleCellClick(filteredIndex, col)}
                      className={editingCell?.row === originalIndex && editingCell?.col === col ? 'editing' : ''}
                    >
                      {editingCell?.row === originalIndex && editingCell?.col === col ? (
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={handleCellSave}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleCellSave();
                            } else if (e.key === 'Escape') {
                              handleCellCancel();
                            }
                          }}
                          autoFocus
                          className="cell-input"
                        />
                      ) : (
                        <span>{row[col] || ''}</span>
                      )}
                    </td>
                  ))}
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filteredData.length > 0 && totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-secondary pagination-btn"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          
          <div className="pagination-info">
            <span>
              Page {currentPage} of {totalPages}
            </span>
            {totalPages <= 10 ? (
              <div className="page-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    className={`btn pagination-page-btn ${currentPage === page ? 'active' : ''}`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                ))}
              </div>
            ) : (
              <div className="page-numbers">
                {currentPage > 2 && (
                  <>
                    <button
                      className="btn pagination-page-btn"
                      onClick={() => handlePageChange(1)}
                    >
                      1
                    </button>
                    {currentPage > 3 && <span className="pagination-ellipsis">...</span>}
                  </>
                )}
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let page;
                  if (currentPage <= 3) {
                    page = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    page = totalPages - 4 + i;
                  } else {
                    page = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={page}
                      className={`btn pagination-page-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </button>
                  );
                })}
                {currentPage < totalPages - 2 && (
                  <>
                    {currentPage < totalPages - 3 && <span className="pagination-ellipsis">...</span>}
                    <button
                      className="btn pagination-page-btn"
                      onClick={() => handlePageChange(totalPages)}
                    >
                      {totalPages}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            className="btn btn-secondary pagination-btn"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default DataTable;

