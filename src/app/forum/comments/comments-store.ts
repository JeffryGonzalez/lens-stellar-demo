import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { setEntities, withEntities } from '@ngrx/signals/entities';

export type Comment = {
  id: number;
  postId: number;
  name: string;
  email: string;
  body: string;
};

export const commentsStore = signalStore(
  withState({
    isLoading: true,
  }),
  withEntities<Comment>(),
  withMethods((state) => {
    return {
        _load: async () => fetch('https://jsonplaceholder.typicode.com/comments')
          .then(res => res.json())
          .then((comments: Comment[]) => patchState(state, setEntities(comments)))
    }
  }),
  withComputed(state => {
    return {
        comments: computed(() => state.entities() || [])
    }
  }),
  withHooks({
    onInit(store) {
        store._load().then(() => patchState(store, { isLoading: false }));
    },
  })
);
