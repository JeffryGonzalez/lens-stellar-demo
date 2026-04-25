import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';

const ENDPOINT = 'https://jsonplaceholder.typicode.com/comments';

const typicalComments = [
  { id: 1, postId: 1, name: 'Welcome aboard', email: 'jamie@example.com', body: 'Glad to be here. Looking forward to lurking.' },
  { id: 2, postId: 1, name: 'Re: welcome', email: 'priya@example.com', body: 'Hello! Where is everyone joining from?' },
  { id: 3, postId: 3, name: 'On signals', email: 'devon@example.com', body: 'httpResource has been great for read-only views — gives you value()/isLoading()/error() out of the box.' },
  { id: 4, postId: 3, name: 'Counterpoint', email: 'maria@example.com', body: 'Fine for reads. For mutations I still reach for httpClient.' },
  { id: 5, postId: 5, name: 'On hyperreality', email: 'simulacrum@hyperreal.example', body: 'The map precedes the territory; the mock precedes the API. — J.B.' },
];

const emptyEmailComments = [
  typicalComments[0],
  // empty string — comment.email[0] is undefined, .toUpperCase() throws
  { id: 98, postId: 1, name: 'Anonymous', email: '', body: 'No email on this comment.' },
  // missing field entirely — same crash, different cause
  { id: 99, postId: 1, name: 'Also anonymous', body: 'No email field at all.' },
] as unknown[];

const malformedComments = [
  // missing name
  { id: 1, postId: 1, email: 'one@example.com', body: 'Has email and body but no name.' },
  // missing body
  { id: 2, postId: 1, name: 'Bodyless', email: 'two@example.com' },
  // missing postId — badge will read "post undefined"
  { id: 3, name: 'Floating Comment', email: 'three@example.com', body: 'No post to belong to.' },
] as unknown[];

const overloadedComments = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  postId: (i % 5) + 1,
  name: `Comment ${i + 1}`,
  email: `commenter${i + 1}@example.com`,
  body: `This is the body of comment ${i + 1}. Long enough to wrap to a second line in the list-col-wrap container, which is roughly what users will actually post.`,
}));

export default [
  http.get(ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json([]);
      case 'slow':
        await delay('real');
        return HttpResponse.json(typicalComments);
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'unauthorized':
        return new HttpResponse(null, { status: 401 });
      case 'empty-email':
        return HttpResponse.json(emptyEmailComments);
      case 'malformed-data':
        return HttpResponse.json(malformedComments);
      case 'overloaded':
        return HttpResponse.json(overloadedComments);
      case 'typical':
      default:
        return HttpResponse.json(typicalComments);
    }
  }),
] as HttpHandler[];
