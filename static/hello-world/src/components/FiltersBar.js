import React from 'react';
import Select from 'react-select';

function FiltersBar({
  projectOptions,
  userOptions,
  selectedProjects,
  setSelectedProjects,
  selectedUsers,
  setSelectedUsers,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
  onSearch,
}) {
  return (
    <div className="filters">
      {/* Projects */}
      <div className="filter-group">
        <label className="filter-label">Projects</label>
        <Select
          isMulti
          className="select"
          classNamePrefix="select"
          options={projectOptions}
          value={selectedProjects}
          onChange={setSelectedProjects}
          placeholder="Select projects"
        />
      </div>

      {/* Users */}
      <div className="filter-group">
        <label className="filter-label">Users</label>
        <Select
          isMulti
          className="select"
          classNamePrefix="select"
          options={userOptions}
          value={selectedUsers}
          onChange={setSelectedUsers}
          placeholder="Select users"
        />
      </div>

      {/* Date range */}
      <div className="filter-group">
        <label className="filter-label">Date range</label>
        <div className="date-row">
          <input
            type="date"
            className="date-input"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
          <span className="date-separator">to</span>
          <input
            type="date"
            className="date-input"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </div>

      <div className="filter-group search-group">
        <label className="filter-label">&nbsp;</label>
        <button className="search-button" onClick={onSearch}>Search</button>
      </div>
    </div>
  );
}

export default FiltersBar;
