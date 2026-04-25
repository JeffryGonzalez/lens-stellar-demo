import { httpResource } from '@angular/common/http';
import { signalStore, withProps } from '@ngrx/signals';

export type Post = {
  id: number;
  userId: number;
  title: string;
  body: string;
};

export const postsStore = signalStore(
  { providedIn: 'root' },
  withProps(() => ({
    posts: httpResource<Post[]>(() => 'https://jsonplaceholder.typicode.com/posts'),
  })),
);
