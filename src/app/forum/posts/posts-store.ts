import { httpResource } from '@angular/common/http';
import { computed } from '@angular/core';
import { withStellarDevtools } from '@hypertheory-labs/stellar-ng-devtools';
import { patchState, signalStore, withComputed, withHooks, withMethods, withProps, withState } from '@ngrx/signals';
import { setEntities, withEntities } from '@ngrx/signals/entities';

export type Post = {
  id: number;
  userId: number;
  title: string;
  body: string;
};

export const postsStore = signalStore(
  withStellarDevtools('Posts Store', {
    description: 'Manages forum posts. Each post is authored by a user in the Users Store and can have comments in the Comments Store.',
    sourceHint: 'src/app/forum/posts/posts-store.ts',
  }),

  withEntities<Post>(),
  withMethods((state) => {
    return {
        _load: async () => fetch('https://jsonplaceholder.typicode.com/posts')
          .then(res => res.json())
          .then((posts: Post[]) => patchState(state, setEntities(posts)))
    }
  }),
  withComputed(state => {
    return {
        posts: computed(()=> state.entities() || [])
    }
  }),
  withHooks({
    onInit(store) {
        store._load();
    },
  })

);
