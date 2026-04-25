import { Routes } from '@angular/router';
import { Watchlist } from './watchlist';
import { watchlistStore } from './watchlist-store';

export const watchlistRoutes: Routes = [
  {
    path: '',
    component: Watchlist,
    providers: [watchlistStore],
  },
];
