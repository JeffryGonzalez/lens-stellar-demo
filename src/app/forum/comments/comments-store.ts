import { computed } from '@angular/core';
import { withStellarDevtools } from '@hypertheory-labs/stellar-ng-devtools';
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
  withStellarDevtools('Comments Store', {
    description: 'Manages forum comments. Each comment belongs to a post in the Posts Store.',
    sourceHint: 'src/app/forum/comments/comments-store.ts',
  }),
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
