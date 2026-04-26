import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'forum',
        loadChildren: () => import('./forum/forum.routes').then(m => m.forumRoutes)
    },
    {
        path: 'episodes',
        loadChildren: () => import('./watchlist/watchlist.routes').then(m => m.watchlistRoutes)
    }
];
