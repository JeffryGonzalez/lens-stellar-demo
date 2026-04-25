import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';

const ENDPOINT = 'https://jsonplaceholder.typicode.com/posts';

const typicalPosts = [
  { id: 1, userId: 1, title: 'Welcome to the forum', body: 'First post.\nFeel free to introduce yourself.' },
  { id: 2, userId: 1, title: 'Posting guidelines', body: 'Be kind. No cross-posting. Keep it on-topic.' },
  { id: 3, userId: 2, title: 'Question about Angular signals', body: 'Anyone tried httpResource for read-only data?' },
  { id: 4, userId: 2, title: 'Re: signals', body: 'Works well for GETs. Mutation story is still evolving.' },
  { id: 5, userId: 3, title: 'Off-topic: weekend plans', body: 'Going hiking Saturday. DM if you want to join.' },
];

const malformedPosts = [
  { id: 1, userId: 1, title: 'Has both fields', body: 'Normal post.' },
  { id: 2, userId: 1, body: 'Missing title' },
  { id: 3, userId: 1, title: 'Missing body' },
] as unknown[];

export default [
  http.get(ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json([]);
      case 'slow':
        await delay('real');
        return HttpResponse.json(typicalPosts);
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'unauthorized':
        return new HttpResponse(null, { status: 401 });
      case 'malformed-data':
        return HttpResponse.json(malformedPosts);
      case 'typical':
      default:
        return HttpResponse.json(typicalPosts);
    }
  }),
] as HttpHandler[];
 