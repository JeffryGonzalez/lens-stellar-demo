import { HttpHandler } from 'msw';
import postsHandler from './posts/posts';
import usersHandler from './users/users';
import commentsHandler from './comments/comments';
import showsHandler from './shows/shows';
import episodesHandler from './episodes/episodes';

export const handlers: HttpHandler[] = [
  ...postsHandler,
  ...usersHandler,
  ...commentsHandler,
  ...showsHandler,
  ...episodesHandler,
];
