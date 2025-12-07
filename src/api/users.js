import { asUser, route } from '@forge/api';

export async function getUsers() {
  console.log('getUsers called');

  const response = await asUser().requestJira(
    route`/rest/api/3/users/search?maxResults=1000`,
    {
      headers: {
        Accept: 'application/json',
      },
    }
  );

  if (!response.ok) {
    const text = await response.text();
    console.error('Jira API error (users):', response.status, text);
    throw new Error(`Jira API error ${response.status}`);
  }

  const users = await response.json();
  console.log(`Fetched ${users.length} users`);
  return users;
}
