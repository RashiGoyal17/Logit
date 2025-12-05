import React, { useEffect, useState } from 'react';
import { invoke } from '@forge/bridge';
import './App.css';


function App() {
    const [projects, setProjects] = useState([]);
    const [filteredProjects, setFilteredProjects] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // 1. Load projects from backend on first render
    useEffect(() => {
        const loadProjects = async () => {
            try {
                const data = await invoke('getProjects'); 
                console.log(data);// calls backend resolver
                setProjects(data);
                setFilteredProjects(data || []);
            } catch (err) {
                console.error(err);
                setError('Unable to load projects. Check Forge logs.');
            } finally {
                setLoading(false);
            }
        };

        loadProjects();
    }, []);

    // 2. Filter when searchTerm or projects change
    useEffect(() => {
        const term = searchTerm.trim().toLowerCase();

        // If input is empty or 'all', show everything
        if (!term || term === 'all') {
            setFilteredProjects(projects);
            return;
        }

        const list = projects.filter((p) => {
            const name = (p.name || '').toLowerCase();
            const key = (p.key || '').toLowerCase();
            return name.includes(term) || key.includes(term);
        });

        setFilteredProjects(list);
    }, [searchTerm, projects]);

    return (
        <div className="page">
            <div className="card">
                <h1 className="title">Jira Projects</h1>

                <div className="filter-row">
                    <input
                        className="filter-input"
                        placeholder="Type project name/key or 'all'"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button
                        className="clear-btn"
                        type="button"
                        onClick={() => setSearchTerm('')}
                    >
                        Clear
                    </button>
                </div>

                {loading && <div className="message">Loading projects…</div>}
                {error && <div className="message error">{error}</div>}

                {!loading && !error && (
                    <>
                        <div className="summary">
                            Showing {filteredProjects.length} of {projects.length} projects
                        </div>

                        <div className="table-wrapper">
                            <table className="projects-table">
                                <thead>
                                    <tr>
                                        <th>Key</th>
                                        <th>Name</th>
                                        <th>Category</th>
                                        <th>Type</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProjects.map((p) => (
                                        <tr key={p.id}>
                                            <td>{p.key}</td>
                                            <td className="project-name">
                                                {p.avatarUrls?.['16x16'] && (
                                                    <img
                                                        className="avatar"
                                                        src={p.avatarUrls['16x16']}
                                                        alt=""
                                                    />
                                                )}
                                                {p.name}
                                            </td>
                                            <td>{p.projectCategory?.name || '-'}</td>
                                            <td>{p.style || '-'}</td>
                                        </tr>
                                    ))}

                                    {filteredProjects.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="message">
                                                No projects match your search.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default App;

