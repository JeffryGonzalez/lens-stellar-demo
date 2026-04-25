import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { postsStore } from './posts-store';

@Component({
  selector: 'app-posts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold">Posts</h2>
        @if (!store.posts.isLoading() && store.posts.value()) {
          <span class="badge badge-neutral">{{ store.posts.value()!.length }} total</span>
        }
      </div>

      @if (store.posts.isLoading()) {
        <div class="flex justify-center p-12">
          <span class="loading loading-spinner loading-lg text-primary"></span>
        </div>
      } @else if (store.posts.error()) {
        <div class="alert alert-error">
          <span>Failed to load posts.</span>
        </div>
      } @else {
        <div class="grid gap-4 md:grid-cols-2">
          @for (post of store.posts.value(); track post.id) {
            <div class="card bg-base-100 shadow-sm">
              <div class="card-body">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="card-title text-base capitalize">{{ post.title }}</h3>
                  <span class="badge badge-ghost badge-sm">#{{ post.id }}</span>
                </div>
                <p class="text-sm text-base-content/70">{{ post.body }}</p>
                <div class="card-actions justify-end mt-2">
                  <span class="badge badge-outline badge-sm">user {{ post.userId }}</span>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class Posts {
  protected readonly store = inject(postsStore);
}
