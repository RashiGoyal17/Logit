import Resolver from '@forge/resolver';
import { asUser, requestJira, route } from '@forge/api';
import { getProjects } from './api/projects';
import { getUsers } from './api/users';
import { getWorklogs } from './api/worklog';


const resolver = new Resolver();

resolver.define('getProjects', async () => {
  return await getProjects();
});

resolver.define('getUsers', async () => {
  return await getUsers();
});

resolver.define('getWorklogs', async (req) => {
  try {
    const { projectKeys, userIds, fromDate, toDate } = req.payload;
    return await getWorklogs({ projectKeys, userIds, fromDate, toDate });
  } catch (error) {
    console.error('Error in getWorklogs resolver:', error);
    throw error;
  }
});

export const handler = resolver.getDefinitions();
