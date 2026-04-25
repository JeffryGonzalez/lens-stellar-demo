import { httpResource } from '@angular/common/http';
import { signalStore, withProps } from '@ngrx/signals';

export type User = {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  company: { name: string; catchPhrase: string; bs: string };
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: { lat: string; lng: string };
  };
};

export const usersStore = signalStore(
  { providedIn: 'root' },
  withProps(() => ({
    users: httpResource<User[]>(() => 'https://jsonplaceholder.typicode.com/users'),
  })),
);
