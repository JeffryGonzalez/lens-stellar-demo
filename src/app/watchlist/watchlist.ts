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
                          [disabled]="!!store.pendingEpisodes()[episode.id]"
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
