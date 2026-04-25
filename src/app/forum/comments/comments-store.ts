import { httpResource } from '@angular/common/http';
import { signalStore, withProps } from '@ngrx/signals';

export type Comment = {
  id: number;
  postId: number;
  name: string;
  email: string;
  body: string;
};

export const commentsStore = signalStore(
  { providedIn: 'root' },
  withProps(() => ({
    comments: httpResource<Comment[]>(() => 'https://jsonplaceholder.typicode.com/comments'),
  })),
);
