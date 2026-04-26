import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';
import type { Show } from '../../app/watchlist/watchlist-store';

const ENDPOINT = '/api/shows';

let nextId = 1000;

export default [
  http.post(ENDPOINT, async ({ request }) => {
    const scenario = activeScenarios[`POST ${ENDPOINT}`] ?? 'success';
    const body = (await request.json()) as Omit<Show, 'id'>;

    switch (scenario) {
      case 'slow':
        await delay('real');
        return HttpResponse.json({ id: ++nextId, ...body }, { status: 201 });
      case 'never-resolves':
        await delay('infinite');
        return HttpResponse.json({ id: ++nextId, ...body }, { status: 201 });
      case 'validation-error':
        return HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Invalid show',
            status: 422,
            errors: { year: 'Year must be between 1900 and the current year.' },
          },
          { status: 422 },
        );
      case 'conflict':
        return HttpResponse.json(
          { type: 'about:blank', title: 'Duplicate show', status: 409 },
          { status: 409 },
        );
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'unauthorized':
        return HttpResponse.json(
          { type: 'about:blank', title: 'Session expired', status: 401 },
          { status: 401 },
        );
      case 'success':
      default:
        return HttpResponse.json({ id: ++nextId, ...body }, { status: 201 });
    }
  }),
] as HttpHandler[];
