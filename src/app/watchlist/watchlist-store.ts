import { computed } from '@angular/core';
import { withStellarDevtools } from '@hypertheory-labs/stellar-ng-devtools';
import { patchState, signalStore, type, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { addEntity, removeEntity, setEntities, updateEntity, withEntities } from '@ngrx/signals/entities';

export type Show = {
  id: number;
  title: string;
  year: number;
  creator: string;
};

export type Episode = {
  id: number;
  showId: number;
  season: number;
  number: number;
  title: string;
  watched: boolean;
};

export type ShowWithEpisodes = Show & {
  episodes: Episode[];
  watchedCount: number;
};

export type OrphanedEpisode = Episode & { reason: 'unknown-show' };

type WatchlistState = {
  showsLoading: boolean;
  episodesLoading: boolean;
  pendingEpisodes: Record<number, true>;
};

export const watchlistStore = signalStore(
  withStellarDevtools('Watchlist Store', {
    description:
      'Single store for the watchlist feature. Owns shows + episodes as separate collections; exposes a joined view (shows with episodes nested) as the primary read model. Hits two GET endpoints concurrently — shows is the load gate, episodes is progressive enhancement.',
    sourceHint: 'src/app/watchlist/watchlist-store.ts',
  }),
  withState<WatchlistState>({
    showsLoading: true,
    episodesLoading: true,
    pendingEpisodes: {},
  }),
  withEntities({ collection: 'shows', entity: type<Show>() }),
  withEntities({ collection: 'episodes', entity: type<Episode>() }),
  withMethods((store) => ({
    _loadShows: async () => {
      try {
        const res = await fetch('/api/shows');
        if (!res.ok) throw new Error(`shows ${res.status}`);
        const shows: Show[] = await res.json();
        patchState(store, setEntities(shows, { collection: 'shows' }));
      } finally {
        patchState(store, { showsLoading: false });
      }
    },
    _loadEpisodes: async () => {
      try {
        const res = await fetch('/api/episodes');
        if (!res.ok) throw new Error(`episodes ${res.status}`);
        const episodes: Episode[] = await res.json();
        patchState(store, setEntities(episodes, { collection: 'episodes' }));
      } finally {
        patchState(store, { episodesLoading: false });
      }
    },
    addShow: async (input: { title: string; year: number; creator: string }) => {
      const tempId = -Date.now();
      const optimistic: Show = { id: tempId, ...input };
      patchState(store, addEntity(optimistic, { collection: 'shows' }));
      try {
        const res = await fetch('/api/shows', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`add ${res.status}`);
        const created: Show = await res.json();
        patchState(store, removeEntity(tempId, { collection: 'shows' }));
        patchState(store, addEntity(created, { collection: 'shows' }));
      } catch {
        patchState(store, removeEntity(tempId, { collection: 'shows' }));
      }
    },
    markEpisodeWatched: async (episodeId: number, watched: boolean) => {
      if (store.pendingEpisodes()[episodeId]) return;
      patchState(store, (state) => ({
        pendingEpisodes: { ...state.pendingEpisodes, [episodeId]: true as const },
      }));
      patchState(
        store,
        updateEntity({ id: episodeId, changes: { watched } }, { collection: 'episodes' }),
      );
      try {
        const res = await fetch(`/api/episodes/${episodeId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ watched }),
        });
        if (!res.ok) throw new Error(`patch ${res.status}`);
      } catch {
        patchState(
          store,
          updateEntity({ id: episodeId, changes: { watched: !watched } }, { collection: 'episodes' }),
        );
      } finally {
        patchState(store, (state) => {
          const { [episodeId]: _, ...rest } = state.pendingEpisodes;
          return { pendingEpisodes: rest };
        });
      }
    },
  })),
  withComputed((store) => ({
    shows: computed<ShowWithEpisodes[]>(() => {
      const episodesByShow = new Map<number, Episode[]>();
      for (const episode of store.episodesEntities()) {
        const list = episodesByShow.get(episode.showId) ?? [];
        list.push(episode);
        episodesByShow.set(episode.showId, list);
      }
      return store.showsEntities().map((show) => {
        const episodes = (episodesByShow.get(show.id) ?? []).slice().sort((a, b) =>
          a.season === b.season ? a.number - b.number : a.season - b.season,
        );
        return {
          ...show,
          episodes,
          watchedCount: episodes.filter((e) => e.watched).length,
        };
      });
    }),
    orphanedEpisodes: computed<OrphanedEpisode[]>(() => {
      const knownShowIds = new Set(store.showsEntities().map((s) => s.id));
      return store
        .episodesEntities()
        .filter((e) => !knownShowIds.has(e.showId))
        .map((e) => ({ ...e, reason: 'unknown-show' as const }));
    }),
  })),
  withHooks({
    onInit(store) {
      store._loadShows();
      store._loadEpisodes();
    },
  }),
);
