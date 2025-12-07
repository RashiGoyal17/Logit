import { asUser, route } from '@forge/api';

export async function getWorklogs({ projectKeys, userIds, fromDate, toDate }) {
    // Construct JQL
    let jqlParts = [];

    if (projectKeys && projectKeys.length > 0) {
        const jqlProjects = projectKeys.map(key => `"${key}"`).join(',');
        jqlParts.push(`project in (${jqlProjects})`);
    }

    if (fromDate) {
        jqlParts.push(`worklogDate >= "${fromDate}"`);
    }
    if (toDate) {
        jqlParts.push(`worklogDate <= "${toDate}"`);
    }

    if (userIds && userIds.length > 0) {
        const jqlUsers = userIds.map(id => `"${id}"`).join(',');
        jqlParts.push(`worklogAuthor in (${jqlUsers})`);
    }

    const jql = jqlParts.length > 0 ? jqlParts.join(' AND ') : '';
    console.log('Searching with JQL:', jql);

    // We need to fetch enough worklogs. 
    // Note: 'fields' parameter with 'worklog' returns max 20 worklogs per issue.
    // If we need more, we'd need to fetch them separately, but for this MVP we'll assume < 20 per issue in the range.
    const response = await asUser().requestJira(route`/rest/api/3/search/jql`, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            jql: jql,
            fields: ['worklog', 'summary', 'project'],
            maxResults: 500
        })
    });

    if (!response.ok) {
        const text = await response.text();
        console.error('Jira API error (worklog search):', response.status, text);
        throw new Error(`Jira API error ${response.status}`);
    }

    const data = await response.json();
    const issues = data.issues;

    const allWorklogs = [];

    for (const issue of issues) {
        // issue.fields.worklog might be null if no worklogs (though JQL should prevent this, but safe to check)
        const worklogData = issue.fields.worklog;
        if (!worklogData || !worklogData.worklogs) continue;

        const issueWorklogs = worklogData.worklogs;

        // Filter worklogs manually because JQL filters ISSUES, not individual worklogs
        for (const log of issueWorklogs) {
            const logDate = log.started.substring(0, 10); // YYYY-MM-DD

            // Check date range
            if (fromDate && logDate < fromDate) continue;
            if (toDate && logDate > toDate) continue;

            // Check author
            if (userIds && userIds.length > 0) {
                if (!userIds.includes(log.author.accountId)) continue;
            }

            allWorklogs.push({
                id: log.id,
                issueKey: issue.key,
                issueSummary: issue.fields.summary,
                projectKey: issue.fields.project.key,
                projectName: issue.fields.project.name,
                projectAvatar: issue.fields.project.avatarUrls['16x16'],
                authorName: log.author.displayName,
                authorAvatar: log.author.avatarUrls['16x16'],
                authorId: log.author.accountId,
                date: logDate,
                timeSpent: log.timeSpent,
                timeSpentSeconds: log.timeSpentSeconds,
                comment: log.comment
            });
        }
    }

    return allWorklogs;
}
