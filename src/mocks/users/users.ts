import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';

const ENDPOINT = 'https://jsonplaceholder.typicode.com/users';

const typicalUsers = [
  {
    id: 1,
    name: 'Leanne Graham',
    username: 'bret',
    email: 'leanne@example.com',
    phone: '555-0101',
    website: 'leanne.example',
    company: { name: 'Acme Co', catchPhrase: 'We make things', bs: 'synergize' },
    address: { street: '1 Main St', suite: 'Apt 1', city: 'Springfield', zipcode: '12345', geo: { lat: '0', lng: '0' } },
  },
  {
    id: 2,
    name: 'Ervin Howell',
    username: 'antonette',
    email: 'ervin@example.com',
    phone: '555-0102',
    website: 'antonette.example',
    company: { name: 'Globex', catchPhrase: 'Worldwide reach', bs: 'leverage' },
    address: { street: '2 Oak Ave', suite: 'Suite 2', city: 'Shelbyville', zipcode: '23456', geo: { lat: '0', lng: '0' } },
  },
  {
    id: 3,
    name: 'Clementine Bauch',
    username: 'samantha',
    email: 'clementine@example.com',
    phone: '555-0103',
    website: 'samantha.example',
    company: { name: 'Initech', catchPhrase: 'TPS reports', bs: 'optimize' },
    address: { street: '3 Pine Ln', suite: 'Suite 3', city: 'North Haverbrook', zipcode: '34567', geo: { lat: '0', lng: '0' } },
  },
  {
    id: 4,
    name: 'Patricia Lebsack',
    username: 'karianne',
    email: 'patricia@example.com',
    phone: '555-0104',
    website: 'karianne.example',
    company: { name: 'Acme Co', catchPhrase: 'We make things', bs: 'synergize' },
    address: { street: '4 Elm St', suite: 'Apt 4', city: 'Springfield', zipcode: '45678', geo: { lat: '0', lng: '0' } },
  },
  {
    id: 5,
    name: 'Chelsey Dietrich',
    username: 'kamren',
    email: 'chelsey@example.com',
    phone: '555-0105',
    website: 'kamren.example',
    company: { name: 'Soylent', catchPhrase: "It's people", bs: 'innovate' },
    address: { street: '5 Birch Rd', suite: 'Suite 5', city: 'Capital City', zipcode: '56789', geo: { lat: '0', lng: '0' } },
  },
];

const missingNestedUsers = [
  // typical user, baseline
  typicalUsers[0],
  // missing company entirely — template's user.company.name will throw
  { id: 99, name: 'Companyless Carol', username: 'carol', email: 'carol@example.com', phone: '', website: '', address: typicalUsers[0].address },
  // missing address entirely — user.address.city will throw
  { id: 100, name: 'Addressless Adam', username: 'adam', email: 'adam@example.com', phone: '', website: '', company: typicalUsers[0].company },
] as unknown[];

const malformedUsers = [
  { id: 1, username: 'no-name', email: 'one@example.com', company: typicalUsers[0].company, address: typicalUsers[0].address },
  { id: 2, name: 'No Email', username: 'no-email', company: typicalUsers[0].company, address: typicalUsers[0].address },
  { id: 3, name: 'No Username', email: 'three@example.com', company: typicalUsers[0].company, address: typicalUsers[0].address },
] as unknown[];

export default [
  http.get(ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json([]);
      case 'slow':
        await delay('real');
        return HttpResponse.json(typicalUsers);
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'unauthorized':
        return new HttpResponse(null, { status: 401 });
      case 'missing-nested':
        return HttpResponse.json(missingNestedUsers);
      case 'malformed-data':
        return HttpResponse.json(malformedUsers);
      case 'typical':
      default:
        return HttpResponse.json(typicalUsers);
    }
  }),
] as HttpHandler[];
