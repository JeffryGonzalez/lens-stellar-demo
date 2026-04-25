import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';

const ENDPOINT = '/api/shows';

const typicalShows = [
  { id: 1, title: 'Twin Peaks', year: 1990, creator: 'David Lynch & Mark Frost' },
  { id: 2, title: 'Twin Peaks: The Return', year: 2017, creator: 'David Lynch & Mark Frost' },
  { id: 3, title: 'Severance', year: 2022, creator: 'Dan Erickson' },
  { id: 4, title: 'The Bear', year: 2022, creator: 'Christopher Storer' },
];

let nextId = 100;

export default [
  http.get(ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json([]);
      case 'slow':
        await delay('real');
        return HttpResponse.json(typicalShows);
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'typical':
      default:
        return HttpResponse.json(typicalShows);
    }
  }),

  http.post(ENDPOINT, async ({ request }) => {
    const scenario = activeScenarios[`POST ${ENDPOINT}`] ?? 'created';
    const body = (await request.json()) as { title: string; year: number; creator: string };

    switch (scenario) {
      case 'slow':
        await delay('real');
        return HttpResponse.json({ id: nextId++, ...body }, { status: 201 });
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'validation-error':
        return HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Validation failed',
            status: 422,
            errors: { year: ['Year must be between 1900 and the current year.'] },
          },
          { status: 422 },
        );
      case 'created':
      default:
        return HttpResponse.json({ id: nextId++, ...body }, { status: 201 });
    }
  }),
] as HttpHandler[];
