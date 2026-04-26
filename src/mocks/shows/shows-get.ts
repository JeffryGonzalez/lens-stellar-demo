import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';
import type { Show } from '../../app/watchlist/watchlist-store';

const ENDPOINT = '/api/shows';

const typicalShows: Show[] = [
  { id: 1, title: 'Severance', year: 2022, creator: 'Dan Erickson' },
  { id: 2, title: 'Better Call Saul', year: 2015, creator: 'Vince Gilligan' },
  { id: 3, title: 'Andor', year: 2022, creator: 'Tony Gilroy' },
];

const overloadedShows: Show[] = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  title: `Show ${i + 1}`,
  year: 2000 + (i % 25),
  creator: `Creator ${String.fromCharCode(65 + (i % 26))}`,
}));

export default [
  http.get(ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json([] as Show[]);
      case 'overloaded':
        return HttpResponse.json(overloadedShows);
      case 'slow':
        await delay(3000);
        return HttpResponse.json(typicalShows);
      case 'never-resolves':
        await delay('infinite');
        return HttpResponse.json(typicalShows);
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'unauthorized':
        return HttpResponse.json(
          { type: 'about:blank', title: 'Session expired', status: 401 },
          { status: 401 },
        );
      case 'typical':
      default:
        return HttpResponse.json(typicalShows);
    }
  }),
] as HttpHandler[];
