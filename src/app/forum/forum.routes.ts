import { Routes } from '@angular/router';
import { Forum } from './forum';
import { postsStore } from './posts/posts-store';
import { commentsStore } from './comments/comments-store';
import { usersStore } from './users/users-store';

export const forumRoutes: Routes = [
  {
    path: '',
    component: Forum,
    providers: [postsStore, commentsStore, usersStore],
    children: [
      { path: '', redirectTo: 'posts', pathMatch: 'full' },
      {
        path: 'posts',
        loadComponent: () => import('./posts/posts').then(m => m.Posts),
      },
      {
        path: 'users',
        loadComponent: () => import('./users/users').then(m => m.Users),
      },
      {
        path: 'comments',
        loadComponent: () => import('./comments/comments').then(m => m.Comments),
      },
      {
        path: 'threads',
        loadComponent: () => import('./threads/threads').then(m => m.Threads),
      },
    ],
  },
];
