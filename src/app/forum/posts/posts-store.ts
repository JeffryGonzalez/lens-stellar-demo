import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods } from '@ngrx/signals';
import { setEntities, withEntities } from '@ngrx/signals/entities';

export type Post = {
  id: number;
  userId: number;
  title: string;
  body: string;
};

export const postsStore = signalStore(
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
