import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';
import type { Episode } from '../../app/watchlist/watchlist-store';

const ENDPOINT = '/api/episodes';

const typicalEpisodes: Episode[] = [
  { id: 101, showId: 1, season: 1, number: 1, title: 'Good News, Bad News', watched: true },
  { id: 102, showId: 1, season: 1, number: 2, title: 'Half Loop', watched: true },
  { id: 103, showId: 1, season: 1, number: 3, title: 'In Perpetuity', watched: false },
  { id: 201, showId: 2, season: 1, number: 1, title: 'Uno', watched: true },
  { id: 202, showId: 2, season: 1, number: 2, title: 'Mijo', watched: false },
  { id: 301, showId: 3, season: 1, number: 1, title: 'Kassa', watched: false },
  { id: 302, showId: 3, season: 1, number: 2, title: 'That Would Be Me', watched: false },
];

const orphanedEpisodes: Episode[] = [
  ...typicalEpisodes,
  { id: 901, showId: 999, season: 1, number: 1, title: 'Lost Episode A', watched: false },
  { id: 902, showId: 999, season: 1, number: 2, title: 'Lost Episode B', watched: false },
  { id: 903, showId: 888, season: 2, number: 5, title: 'Stranger Showing', watched: true },
];

const overloadedEpisodes: Episode[] = Array.from({ length: 60 }, (_, i) => ({
  id: 5000 + i,
  showId: (i % 3) + 1,
  season: Math.floor(i / 10) + 1,
  number: (i % 10) + 1,
  title: `Episode ${i + 1}`,
  watched: i % 4 === 0,
}));

export default [
  http.get(ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json([] as Episode[]);
      case 'with-orphans':
        return HttpResponse.json(orphanedEpisodes);
      case 'overloaded':
        await delay('real');
        return HttpResponse.json(overloadedEpisodes);
      case 'slow':
        await delay('real');
        return HttpResponse.json(typicalEpisodes);
      case 'never-resolves':
        await delay('infinite');
        return HttpResponse.json(typicalEpisodes);
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'unauthorized':
        return HttpResponse.json(
          { type: 'about:blank', title: 'Session expired', status: 401 },
          { status: 401 },
        );
      case 'typical':
      default:
        return HttpResponse.json(typicalEpisodes);
    }
  }),
] as HttpHandler[];
