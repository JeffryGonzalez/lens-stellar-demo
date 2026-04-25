import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';

const LIST_ENDPOINT = '/api/episodes';
const UPDATE_ENDPOINT = '/api/episodes/:id';

const typicalEpisodes = [
  // Twin Peaks (showId: 1)
  { id: 101, showId: 1, season: 1, number: 1, title: 'Pilot', watched: true },
  { id: 102, showId: 1, season: 1, number: 2, title: 'Zen, or the Skill to Catch a Killer', watched: true },
  { id: 103, showId: 1, season: 1, number: 3, title: 'Rest in Pain', watched: false },
  { id: 104, showId: 1, season: 2, number: 7, title: 'Lonely Souls', watched: false },
  { id: 105, showId: 1, season: 2, number: 22, title: 'Beyond Life and Death', watched: false },

  // Twin Peaks: The Return (showId: 2)
  { id: 201, showId: 2, season: 1, number: 1, title: 'Part 1: My log has a message for you', watched: true },
  { id: 202, showId: 2, season: 1, number: 3, title: 'Part 3: Call for help', watched: true },
  { id: 203, showId: 2, season: 1, number: 8, title: 'Part 8: Gotta light?', watched: true },
  { id: 204, showId: 2, season: 1, number: 18, title: 'Part 18: What is your name?', watched: false },

  // Severance (showId: 3)
  { id: 301, showId: 3, season: 1, number: 1, title: 'Good News About Hell', watched: true },
  { id: 302, showId: 3, season: 1, number: 9, title: 'The We We Are', watched: true },
  { id: 303, showId: 3, season: 2, number: 1, title: 'Hello, Ms. Cobel', watched: false },

  // The Bear (showId: 4)
  { id: 401, showId: 4, season: 1, number: 1, title: 'System', watched: true },
  { id: 402, showId: 4, season: 2, number: 7, title: 'Forks', watched: true },
];

export default [
  http.get(LIST_ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${LIST_ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json([]);
      case 'slow':
        await delay('real');
        return HttpResponse.json(typicalEpisodes);
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'typical':
      default:
        return HttpResponse.json(typicalEpisodes);
    }
  }),

  http.patch(UPDATE_ENDPOINT, async ({ params, request }) => {
    const scenario = activeScenarios[`PATCH ${UPDATE_ENDPOINT}`] ?? 'success';
    const id = Number(params['id']);
    const body = (await request.json()) as { watched: boolean };

    switch (scenario) {
      case 'slow':
        await delay('real');
        return HttpResponse.json({ id, watched: body.watched });
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'success':
      default:
        return HttpResponse.json({ id, watched: body.watched });
    }
  }),
] as HttpHandler[];
