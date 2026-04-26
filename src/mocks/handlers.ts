import { HttpHandler } from 'msw';
import showsGetHandler from './shows/shows-get';
import showsCreateHandler from './shows/shows-create';
import episodesGetHandler from './episodes/episodes-get';
import episodesPatchHandler from './episodes/episodes-patch';
import bypassed from './bypassed-endpoints';

const all: HttpHandler[] = [
  ...showsGetHandler,
  ...showsCreateHandler,
  ...episodesGetHandler,
  ...episodesPatchHandler,
];

export const handlers: HttpHandler[] = all.filter((h) => {
  const { method, path } = h.info;
  if (typeof method !== 'string' || typeof path !== 'string') return true;
  return !bypassed.has(`${method} ${path}`);
});
