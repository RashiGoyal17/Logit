import React from 'react';
import { exportCsv } from '../utils/exportCsv';

function HeaderBar({ title, rows }) {
  const handleExport = () => {
    if (!rows || !rows.length) {
      alert('No rows to export');
      return;
    }
    exportCsv('projects-report.csv', rows);
  };

  return (
    <div className="header-row">
      <h1 className="title">{title}</h1>
      <button
        type="button"
        className="clear-btn"
        onClick={handleExport}
        style={{ minWidth: 120 }}
      >
        Export CSV
      </button>
    </div>
  );
}

export default HeaderBar;
