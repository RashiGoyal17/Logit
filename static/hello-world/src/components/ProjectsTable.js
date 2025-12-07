import React, { useMemo } from 'react';

function ProjectsTable({
  worklogs,
  loading,
  error,
  hasSearched,
  fromDate,
  toDate,
  selectedProjects,
  selectedUsers
}) {
  // Determine grouping mode
  // Default: Group by User -> Project
  // If only Projects selected: Group by Project -> User
  const groupByProjectFirst = useMemo(() => {
    if (selectedProjects && selectedProjects.length > 0 && (!selectedUsers || selectedUsers.length === 0)) {
      return true;
    }
    return false;
  }, [selectedProjects, selectedUsers]);

  // Generate date range array
  const dates = useMemo(() => {
    if (!fromDate || !toDate) return [];
    const start = new Date(fromDate);
    const end = new Date(toDate);
    const dateArray = [];
    let current = start;
    while (current <= end) {
      dateArray.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dateArray;
  }, [fromDate, toDate]);

  // Process data
  const groupedData = useMemo(() => {
    if (!worklogs || !worklogs.length) return [];

    const groups = {};

    worklogs.forEach(log => {
      const groupKey = groupByProjectFirst ? log.projectKey : log.authorId;
      const groupName = groupByProjectFirst ? log.projectName : log.authorName;
      const groupAvatar = groupByProjectFirst ? log.projectAvatar : log.authorAvatar;

      const subKey = groupByProjectFirst ? log.authorId : log.projectKey;
      const subName = groupByProjectFirst ? log.authorName : log.projectName;
      const subAvatar = groupByProjectFirst ? log.authorAvatar : log.projectAvatar;

      if (!groups[groupKey]) {
        groups[groupKey] = {
          id: groupKey,
          name: groupName,
          avatar: groupAvatar,
          totalSeconds: 0,
          subItems: {}
        };
      }

      if (!groups[groupKey].subItems[subKey]) {
        groups[groupKey].subItems[subKey] = {
          id: subKey,
          name: subName,
          avatar: subAvatar,
          totalSeconds: 0,
          dailySeconds: {}
        };
      }

      groups[groupKey].totalSeconds += log.timeSpentSeconds;
      groups[groupKey].subItems[subKey].totalSeconds += log.timeSpentSeconds;

      const dateStr = log.date; // YYYY-MM-DD
      groups[groupKey].subItems[subKey].dailySeconds[dateStr] = (groups[groupKey].subItems[subKey].dailySeconds[dateStr] || 0) + log.timeSpentSeconds;
    });

    return Object.values(groups).map(g => ({
      ...g,
      subItems: Object.values(g.subItems)
    }));
  }, [worklogs, groupByProjectFirst]);

  const formatDuration = (seconds) => {
    if (!seconds) return '-';
    const hours = (seconds / 3600).toFixed(1);
    return `${hours}h`;
  };

  const formatDateHeader = (date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getDateKey = (date) => {
    return date.toISOString().split('T')[0];
  };

  if (!hasSearched && !loading && !error) {
    return null;
  }

  return (
    <>
      {loading && <div className="message">Loading worklogs…</div>}
      {error && <div className="message error">{error}</div>}

      {!loading && !error && (
        <>
          <div className="summary">
            Found {worklogs.length} worklog{worklogs.length !== 1 ? 's' : ''}
          </div>

          <div className="table-wrapper">
            <table className="projects-table">
              <thead>
                <tr>
                  <th style={{ minWidth: 200 }}>{groupByProjectFirst ? 'Project / User' : 'User / Project'}</th>
                  <th style={{ minWidth: 80 }}>Total</th>
                  {dates.map(d => (
                    <th key={getDateKey(d)} style={{ minWidth: 60, textAlign: 'center' }}>
                      {formatDateHeader(d)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {groupedData.map(group => (
                  <React.Fragment key={group.id}>
                    {/* Group Header Row */}
                    <tr className="group-header-row" style={{ backgroundColor: '#f4f5f7', fontWeight: 'bold' }}>
                      <td className="project-name">
                        {group.avatar && <img className="avatar" src={group.avatar} alt="" />}
                        {group.name}
                      </td>
                      <td>{formatDuration(group.totalSeconds)}</td>
                      {dates.map(d => <td key={getDateKey(d)}></td>)}
                    </tr>

                    {/* Sub Items Rows */}
                    {group.subItems.map(sub => (
                      <tr key={`${group.id}-${sub.id}`}>
                        <td className="project-name" style={{ paddingLeft: 40 }}>
                          {sub.avatar && <img className="avatar" src={sub.avatar} alt="" />}
                          {sub.name}
                        </td>
                        <td>{formatDuration(sub.totalSeconds)}</td>
                        {dates.map(d => {
                          const dateKey = getDateKey(d);
                          const seconds = sub.dailySeconds[dateKey];
                          return (
                            <td key={dateKey} style={{ textAlign: 'center' }}>
                              {seconds ? formatDuration(seconds) : ''}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}

                {groupedData.length === 0 && (
                  <tr>
                    <td colSpan={dates.length + 2} className="message">
                      No worklogs match your current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

export default ProjectsTable;
