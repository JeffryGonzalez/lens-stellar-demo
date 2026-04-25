import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { commentsStore } from './comments-store';

@Component({
  selector: 'app-comments',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold">Comments</h2>
      </div>
      <ul class="list bg-base-100 rounded-box shadow-sm">
        @for (comment of store.comments(); track comment.id) {
          <li class="list-row">
            <div class="avatar avatar-placeholder">
              <div class="bg-neutral text-neutral-content w-10 rounded-full">
                <span class="text-xs">{{ comment.email[0].toUpperCase() }}</span>
              </div>
            </div>
            <div>
              <div class="font-medium capitalize">{{ comment.name }}</div>
              <div class="text-xs uppercase font-semibold opacity-60">{{ comment.email }}</div>
            </div>
            <p class="list-col-wrap text-sm text-base-content/70">{{ comment.body }}</p>
            <span class="badge badge-ghost badge-sm">post {{ comment.postId }}</span>
          </li>
        }
      </ul>
    </div>
  `,
})
export class Comments {
  protected readonly store = inject(commentsStore);
}
