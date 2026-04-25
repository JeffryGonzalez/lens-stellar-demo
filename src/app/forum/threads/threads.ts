import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { commentsStore, type Comment } from '../comments/comments-store';
import { postsStore, type Post } from '../posts/posts-store';
import { usersStore, type User } from '../users/users-store';

type Thread = {
  post: Post;
  author: User | undefined;
  comments: Comment[];
};

@Component({
  selector: 'app-threads',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold">Threads</h2>
        <span class="badge badge-neutral">{{ threads().length }} threads</span>
      </div>

      <div class="space-y-6">
        @for (thread of threads(); track thread.post.id) {
          <article class="card bg-base-100 shadow-sm">
            <div class="card-body space-y-3">
              <header class="flex items-center gap-3">
                <div class="avatar avatar-placeholder">
                  <div class="bg-neutral text-neutral-content w-10 rounded-full">
                    <span class="text-xs">{{ initial(thread.author) }}</span>
                  </div>
                </div>
                <div class="flex-1">
                  <div class="font-medium">{{ thread.author?.name ?? 'Unknown author' }}</div>
                  @if (thread.author) {
                    <div class="text-xs text-base-content/60">
                      {{ '@' + thread.author.username }} · {{ thread.author.company.name }}
                    </div>
                  } @else {
                    <div class="text-xs text-error">user {{ thread.post.userId }} not in store</div>
                  }
                </div>
                <span class="badge badge-ghost badge-sm">post {{ thread.post.id }}</span>
              </header>

              <h3 class="card-title text-base capitalize">{{ thread.post.title }}</h3>
              <p class="text-sm text-base-content/70">{{ thread.post.body }}</p>

              <div class="divider my-1"></div>

              <section>
                <div class="text-xs font-semibold uppercase opacity-60 mb-2">
                  {{ thread.comments.length }}
                  {{ thread.comments.length === 1 ? 'comment' : 'comments' }}
                </div>
                @if (thread.comments.length === 0) {
                  <p class="text-xs text-base-content/50 italic">No comments yet.</p>
                } @else {
                  <ul class="space-y-2">
                    @for (comment of thread.comments; track comment.id) {
                      <li class="rounded-box bg-base-200 px-3 py-2">
                        <div class="text-xs font-medium capitalize">{{ comment.name }}</div>
                        <div class="text-xs text-base-content/60 mb-1">{{ comment.email }}</div>
                        <p class="text-sm">{{ comment.body }}</p>
                      </li>
                    }
                  </ul>
                }
              </section>
            </div>
          </article>
        }
      </div>
    </div>
  `,
})
export class Threads {
  private readonly posts = inject(postsStore);
  private readonly users = inject(usersStore);
  private readonly comments = inject(commentsStore);

  protected readonly threads = computed<Thread[]>(() => {
    const userById = new Map(this.users.users().map(u => [u.id, u]));
    const commentsByPost = new Map<number, Comment[]>();
    for (const comment of this.comments.comments()) {
      const list = commentsByPost.get(comment.postId) ?? [];
      list.push(comment);
      commentsByPost.set(comment.postId, list);
    }
    return this.posts.posts().map(post => ({
      post,
      author: userById.get(post.userId),
      comments: commentsByPost.get(post.id) ?? [],
    }));
  });

  protected initial(author: User | undefined): string {
    return (author?.name?.[0] ?? '?').toUpperCase();
  }
}
