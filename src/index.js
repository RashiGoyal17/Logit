import Resolver from '@forge/resolver';
import { asUser,requestJira, route } from '@forge/api';


const resolver = new Resolver();

resolver.define('getProjects', async (req) => {
    console.log('getProjects called');

    const response = await asUser().requestJira(route`/rest/api/3/project`, {
        headers: {
            'Accept': 'application/json'
        }
    });

    if (!response.ok) {
        const text = await response.text();
        console.error('Jira API error:', response.status, text);
        throw new Error(`Jira API error ${response.status}`);
    }

    const projects = await response.json();
    console.log(`Fetched ${projects.length} projects`);
    return projects;
});

export const handler = resolver.getDefinitions();

