import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'forum',
        loadChildren: () => import('./forum/forum.routes').then(m => m.forumRoutes)
    }
];
