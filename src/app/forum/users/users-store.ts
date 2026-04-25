import { computed } from '@angular/core';
import { withStellarDevtools } from '@hypertheory-labs/stellar-ng-devtools';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { setEntities, withEntities } from '@ngrx/signals/entities';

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
  withStellarDevtools('Users Store', {
    description: 'Manages forum users. Each user authors posts in the Posts Store.',
    sourceHint: 'src/app/forum/users/users-store.ts',
  }),
  withState({
    isLoading: true,
  }),
  withEntities<User>(),
  withMethods((state) => {
    return {
        _load: async () => fetch('https://jsonplaceholder.typicode.com/users')
          .then(res => res.json())
          .then((users: User[]) => patchState(state, setEntities(users)))
    }
  }),
  withComputed(state => {
    return {
        users: computed(() => state.entities() || [])
    }
  }),
  withHooks({
    onInit(store) {
        store._load().then(() => patchState(store, { isLoading: false }));
    },
  })

);
