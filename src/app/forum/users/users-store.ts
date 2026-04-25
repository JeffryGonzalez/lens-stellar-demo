import { computed } from '@angular/core';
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
