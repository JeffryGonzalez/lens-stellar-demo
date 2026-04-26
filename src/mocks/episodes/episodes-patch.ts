import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';

const ENDPOINT = '/api/episodes/:id';

export default [
  http.patch(ENDPOINT, async () => {
    const scenario = activeScenarios[`PATCH ${ENDPOINT}`] ?? 'success';

    switch (scenario) {
      case 'slow':
        await delay('real');
        return new HttpResponse(null, { status: 204 });
      case 'never-resolves':
        await delay('infinite');
        return new HttpResponse(null, { status: 204 });
      case 'not-found':
        return HttpResponse.json(
          { type: 'about:blank', title: 'Episode not found', status: 404 },
          { status: 404 },
        );
      case 'validation-error':
        return HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Cannot update episode',
            status: 422,
            errors: { watched: 'Episode has not aired yet.' },
          },
          { status: 422 },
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
        return new HttpResponse(null, { status: 204 });
    }
  }),
] as HttpHandler[];
