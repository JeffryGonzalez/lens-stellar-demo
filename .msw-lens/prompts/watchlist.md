# msw-lens context
generated: 2026-04-26T14:08:22.548Z
entry: src/app/watchlist/watchlist.ts

---

## The ask

I'm working on the `Watchlist` component in a web application and want to
create MSW mock scenarios for the endpoints it depends on.

Based on the source files below, please:

1. Identify the HTTP endpoints this component reaches — through its hooks, stores, services, or direct fetch/http calls
2. For each endpoint, generate a `.yaml` manifest in msw-lens format (see "Manifest pattern" below)
3. For each endpoint, also generate a handler stub (`.ts`) with a switch statement
   over the scenario names (see "Handler pattern" below)
4. Register the new handler in `handlers.ts` — match the import pattern shown above
5. For each scenario, cover: happy path, empty/null states, error conditions
   (with appropriate HTTP status codes), slow/timeout, and any edge cases the
   **response type shape** suggests I haven't anticipated

**On scenario descriptions:** say what UI behavior it tests, not what the data
looks like. Not: "Returns an empty items array." Instead: "Tests that the empty
cart message appears and the checkout button disables."

**If an endpoint already has a manifest** below: do not generate a new one. Suggest
scenarios to add to the existing manifest (or note that coverage is sufficient), and
be explicit about which endpoints you treated this way.

Follow the canonical Manifest pattern in the "About msw-lens" section below. If you
notice anything in the component or its markup that suggests a scenario I should
consider but haven't asked about — flag it.

If the provided files are incomplete — init methods with no visible call site,
protected routes with no guard in scope, dependencies that seem to come from
outside what was crawled — **list your assumptions explicitly** rather than
silently filling the gaps.

---

## Source files

### watchlist.ts
`src/app/watchlist/watchlist.ts`
```typescript
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { watchlistStore } from './watchlist-store';

@Component({
  selector: 'app-watchlist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="space-y-6">
      <header class="space-y-1">
        <h1 class="text-3xl font-bold">Watchlist</h1>
        <p class="text-base-content/70">
          A single store, two endpoints, one joined view. The API doesn't exist yet.
        </p>
      </header>

      <section class="card bg-base-100 shadow-sm">
        <div class="card-body">
          <h2 class="card-title text-lg">Add a show</h2>
          <form class="grid grid-cols-1 gap-2 md:grid-cols-[2fr_1fr_2fr_auto]" (ngSubmit)="submit()">
            <input
              class="input input-bordered input-sm"
              placeholder="Title"
              [(ngModel)]="title"
              name="title"
              required />
            <input
              class="input input-bordered input-sm"
              type="number"
              placeholder="Year"
              [(ngModel)]="year"
              name="year"
              required />
            <input
              class="input input-bordered input-sm"
              placeholder="Creator"
              [(ngModel)]="creator"
              name="creator"
              required />
            <button class="btn btn-sm btn-primary" type="submit" [disabled]="!canSubmit()">
              Add
            </button>
          </form>
          <p class="text-xs text-base-content/50">
            Add is optimistic — the show appears with a temporary negative id, then the server response replaces it.
          </p>
        </div>
      </section>

      @if (store.showsLoading()) {
        <section class="space-y-4">
          @for (_ of skeletonRange; track $index) {
            <div class="card bg-base-100 shadow-sm">
              <div class="card-body space-y-3">
                <div class="skeleton h-6 w-48"></div>
                <div class="skeleton h-4 w-32"></div>
                <div class="skeleton h-16 w-full"></div>
              </div>
            </div>
          }
        </section>
      } @else {
        <section class="space-y-4">
          @for (show of store.shows(); track show.id) {
            <article
              class="card bg-base-100 shadow-sm"
              [class.opacity-60]="show.id < 0">
              <div class="card-body space-y-3">
                <header class="flex items-start justify-between gap-3">
                  <div>
                    <h3 class="card-title text-lg">{{ show.title }}</h3>
                    <p class="text-xs text-base-content/60">
                      {{ show.year }} · {{ show.creator }}
                    </p>
                  </div>
                  <div class="flex flex-col items-end gap-1">
                    @if (show.id < 0) {
                      <span class="badge badge-warning badge-sm">pending</span>
                    } @else {
                      <span class="badge badge-ghost badge-sm">show {{ show.id }}</span>
                    }
                    @if (show.episodes.length > 0) {
                      <span class="text-xs text-base-content/60">
                        {{ show.watchedCount }} / {{ show.episodes.length }} watched
                      </span>
                    }
                  </div>
                </header>

                @if (store.episodesLoading()) {
                  <div class="space-y-1">
                    <div class="skeleton h-4 w-full"></div>
                    <div class="skeleton h-4 w-3/4"></div>
                  </div>
                } @else if (show.episodes.length === 0) {
                  <p class="text-xs italic text-base-content/50">No episodes yet.</p>
                } @else {
                  <ul class="space-y-1">
                    @for (episode of show.episodes; track episode.id) {
                      <li
                        class="flex items-center gap-3 rounded-box bg-base-200 px-3 py-2 text-sm">
                        <input
                          type="checkbox"
                          class="checkbox checkbox-sm checkbox-primary"
                          [checked]="episode.watched"
                          (change)="toggle(episode.id, !episode.watched)" />
                        <span class="font-mono text-xs text-base-content/60">
                          S{{ pad(episode.season) }}E{{ pad(episode.number) }}
                        </span>
                        <span [class.line-through]="episode.watched"
                              [class.opacity-60]="episode.watched">
                          {{ episode.title }}
                        </span>
                      </li>
                    }
                  </ul>
                }
              </div>
            </article>
          }

          @if (store.orphanedEpisodes().length > 0) {
            <article class="card bg-warning/10 border border-warning/30">
              <div class="card-body space-y-2">
                <h3 class="card-title text-base text-warning">
                  Orphaned episodes ({{ store.orphanedEpisodes().length }})
                </h3>
                <p class="text-xs text-base-content/70">
                  These episodes arrived before — or without — their show. The race condition
                  is visible: shows fetch is slower than episodes fetch.
                </p>
                <ul class="space-y-1">
                  @for (episode of store.orphanedEpisodes(); track episode.id) {
                    <li class="text-xs">
                      <span class="font-mono">show {{ episode.showId }}</span>
                      ·
                      <span class="font-mono">S{{ pad(episode.season) }}E{{ pad(episode.number) }}</span>
                      ·
                      {{ episode.title }}
                    </li>
                  }
                </ul>
              </div>
            </article>
          }
        </section>
      }
    </div>
  `,
})
export class Watchlist {
  protected readonly store = inject(watchlistStore);

  protected readonly title = signal('');
  protected readonly year = signal<number | null>(null);
  protected readonly creator = signal('');

  protected readonly skeletonRange = [0, 1, 2];

  protected canSubmit(): boolean {
    return !!this.title().trim() && !!this.year() && !!this.creator().trim();
  }

  protected submit(): void {
    if (!this.canSubmit()) return;
    this.store.addShow({
      title: this.title().trim(),
      year: this.year()!,
      creator: this.creator().trim(),
    });
    this.title.set('');
    this.year.set(null);
    this.creator.set('');
  }

  protected toggle(episodeId: number, watched: boolean): void {
    this.store.markEpisodeWatched(episodeId, watched);
  }

  protected pad(n: number): string {
    return n.toString().padStart(2, '0');
  }
}
```

### watchlist-store.ts
`src/app/watchlist/watchlist-store.ts`
```typescript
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
```

---

## Handler registration

### handlers.ts
`src/mocks/handlers.ts`
```typescript
import { HttpHandler } from 'msw';


export const handlers: HttpHandler[] = [];
```

---

## About msw-lens

msw-lens manages MSW scenario switching for web development. Manifests live
alongside handlers under `src/mocks/`. msw-lens writes two tool-owned files:
`src/mocks/active-scenarios.ts` (which scenario is active per endpoint) and
`src/mocks/bypassed-endpoints.ts` (endpoints that pass through to the real API
instead of being mocked). Vite HMR picks up changes immediately.

Both files are tool-owned. Do not include instructions to edit them manually.

Bypass requires MSW worker started with `onUnhandledRequest: 'bypass'` — otherwise
unhandled requests warn or error instead of passing through.

### Manifest pattern (match this exactly)

```yaml
endpoint: /api/resource/   # MUST match the handler's ENDPOINT constant exactly
method: GET
shape: document            # document | collection — determines scenario vocabulary
description: What this endpoint returns

responseType:              # the success-response type
  name: TypeScriptTypeName
  path: relative/path/to/types.ts   # path relative to where you run `lens:context`

errorType:                 # optional — 4xx/5xx response shape (e.g. RFC 9457 ProblemDetails)
  name: ProblemDetails
  path: relative/path/to/types.ts

context:
  sourceHints:             # paths to files that consume this endpoint
    - path/to/store.ts     # LLM reads these directly — provide pointers, not summaries
    - path/to/component.ts
  hints:                   # optional — free-form annotations the code doesn't make obvious
    - "401 always redirects to /login via a route guard"
    - "quantity must be between 1 and 99"

scenarios:
  scenario-name:
    description: What UI behavior this tests (not what the data looks like)
    active: true           # at most one scenario per manifest — marks the default
    httpStatus: 401        # optional — omit for 200
    delay: real            # optional — 'real', 'infinite', or integer-string ms ('2000')
```

Four things are non-negotiable:

1. **`endpoint` MUST match the handler's `ENDPOINT` constant exactly, and both must match what the source actually calls.** If the source uses an absolute URL (e.g. `fetch('https://api.example.com/posts')`), use that absolute URL as both `endpoint` and `ENDPOINT` — MSW intercepts absolute URLs directly. Do not modify the source. The switcher writes keys to `active-scenarios.ts` as `METHOD endpoint` (e.g. `GET /api/cart`); the handler reads keys in the same format. A mismatch is silent — the handler falls through to its default case forever and the switcher appears to do nothing.

2. **`shape` is `document` or `collection` (literal values) for GET endpoints. Omit `shape` for mutations** (POST/PUT/PATCH/DELETE) — the method itself drives the archetype vocabulary.

3. **At most one scenario has `active: true`** — and you should always specify one. The fallback (first scenario in declaration order) reorders silently when the manifest is edited.

4. **`delay` is one of:** `real` (realistic latency), `infinite` (never resolves — tests timeout UI), or an integer-string of milliseconds (`"2000"`).


### Handler pattern (match this exactly)

Every handler follows the shape below. Three things are non-negotiable:

1. **Default-import** `activeScenarios` — the file uses `export default`, not a named export.
2. **Key lookup uses `` `METHOD ${ENDPOINT}` ``** — the switcher writes keys in that format. Missing the method prefix means the switcher has no effect and the handler silently falls through to the default case.
3. **Default-export the handler array** as `HttpHandler[]` — `handlers.ts` aggregates by importing each as a default and spreading.

```typescript
import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';

const ENDPOINT = '/api/cart';

export default [
  http.get(ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json({ items: [], total: 0 });
      case 'unauthorized':
        // Returning a structured ProblemDetails body — see manifest `errorType`
        return HttpResponse.json(
          { type: 'about:blank', title: 'Session expired', status: 401 },
          { status: 401 }
        );
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'slow':
        await delay('real');
        return HttpResponse.json(typicalResponse);
      case 'never-resolves':
        // delay('infinite') — request never settles; tests timeout / loading-stuck UI
        await delay('infinite');
        return HttpResponse.json(typicalResponse);
      case 'typical':
      default:
        return HttpResponse.json(typicalResponse);
    }
  }),
] as HttpHandler[];
```

Register in `handlers.ts` (with the bypass filter):

```typescript
import { HttpHandler } from 'msw';
import cartHandler from './cart/cart';
import bypassed from './bypassed-endpoints';

const all: HttpHandler[] = [...cartHandler];

export const handlers: HttpHandler[] = all.filter((h) => {
  const { method, path } = h.info;
  if (typeof method !== 'string' || typeof path !== 'string') return true;
  return !bypassed.has(`${method} ${path}`);
});
```

`bypassed-endpoints.ts` is tool-owned. The filter removes bypassed endpoints from MSW
registration entirely so matching requests pass through to the real network. Requires
`worker.start({ onUnhandledRequest: 'bypass' })`.

Scenario archetypes to consider:

**Document endpoints** (single item responses):
- `happy-path` — successful response with typical data
- `not-found` — 404, resource doesn't exist
- `unauthorized` — 401, tests auth guards and login redirect
- `server-error` — 500, tests error boundary or fallback UI
- `slow` — MSW delay('real'), tests loading/skeleton states
- `malformed-data` — response missing optional fields or with unexpected nulls

**Collection endpoints** (array/list responses):
- `typical` — N items, normal case
- `empty` — zero items, tests empty-state UI
- `overloaded` — far more items than the UI was designed for (tests pagination, overflow)
- `slow` — tests loading skeleton
- `unauthorized` — 401
- `server-error` — 500

**Mutation endpoints** (POST / PUT / PATCH / DELETE):
- `success` / `created` — 201/202/204, happy path; tests UI confirmation, redirect, or form reset
- `validation-error` — 400/422, field-level ProblemDetails; tests whether error messages surface per-field or as a summary
- `conflict` — 409, duplicate or constraint violation; tests whether the UI surfaces a meaningful message
- `unauthorized` — 401, session expired mid-form; tests redirect or inline session error
- `forbidden` — 403, insufficient role; tests whether the UI blocks submission or shows an access error
- `server-error` — 500; tests whether the form retains input and shows a recoverable error message
- `slow` — MSW delay('real'); tests whether the submit button shows a pending/disabled state during submission
