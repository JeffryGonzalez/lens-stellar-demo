import { Routes } from '@angular/router';
import { Forum } from './forum';

export const forumRoutes: Routes = [
  {
    path: '',
    component: Forum,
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
    ],
  },
];
