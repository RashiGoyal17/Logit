import React, { useEffect, useMemo, useState } from 'react';
import { invoke } from '@forge/bridge';
import HeaderBar from './components/HeaderBar';
import FiltersBar from './components/FiltersBar';
import ProjectsTable from './components/ProjectsTable';
import './App.css';

function App() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [selectedProjects, setSelectedProjects] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [worklogs, setWorklogs] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  // Load projects + users on first render
  useEffect(() => {
    const load = async () => {
      try {
        const [projectsData, usersData] = await Promise.all([
          invoke('getProjects'),
          invoke('getUsers'),
        ]);
        setProjects(projectsData || []);
        setUsers(usersData || []);
      } catch (err) {
        console.error(err);
        setError('Unable to load data. Check Forge logs.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // Options for react-select
  const projectOptions = useMemo(
    () =>
      projects.map((p) => ({
        value: p.key,
        label: `${p.key} — ${p.name}`,
        raw: p,
      })),
    [projects]
  );

  const userOptions = useMemo(
    () =>
      users.map((u) => ({
        value: u.accountId,
        label: u.displayName,
        raw: u,
      })),
    [users]
  );

  const fetchWorklogs = async () => {
    // User requested flexible filtering.
    // We require at least a Date Range to avoid fetching too much data.
    if (!fromDate || !toDate) {
      setError('Please select a Date Range.');
      return;
    }

    setSearchLoading(true);
    setError('');
    setWorklogs([]); // Clear previous results

    try {
      const data = await invoke('getWorklogs', {
        projectKeys: selectedProjects ? selectedProjects.map(p => p.value) : [],
        userIds: selectedUsers ? selectedUsers.map(u => u.value) : [],
        fromDate,
        toDate
      });
      setWorklogs(data);
      setHasSearched(true);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch worklogs.');
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="card">
        {/* Header: title + export */}
        <HeaderBar title="Worklog Report" rows={worklogs} />

        {/* Filters row (projects, users, date range) */}
        <FiltersBar
          projectOptions={projectOptions}
          userOptions={userOptions}
          selectedProjects={selectedProjects}
          setSelectedProjects={setSelectedProjects}
          selectedUsers={selectedUsers}
          setSelectedUsers={setSelectedUsers}
          fromDate={fromDate}
          setFromDate={setFromDate}
          toDate={toDate}
          setToDate={setToDate}
          onSearch={fetchWorklogs}
        />

        {/* Projects table (now Worklog table) */}
        <ProjectsTable
          worklogs={worklogs}
          loading={searchLoading || loading}
          error={error}
          hasSearched={hasSearched}
          fromDate={fromDate}
          toDate={toDate}
          selectedProjects={selectedProjects}
          selectedUsers={selectedUsers}
        />
      </div>
    </div>
  );
}

export default App;


