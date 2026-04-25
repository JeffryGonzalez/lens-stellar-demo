import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-forum',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-3xl font-bold">Forum</h1>
        <p class="text-base-content/70">Browsing data from JSONPlaceholder.</p>
      </div>

      <div role="tablist" class="tabs tabs-box bg-base-100 w-fit">
        <a role="tab" class="tab" routerLink="posts" routerLinkActive="tab-active">Posts</a>
        <a role="tab" class="tab" routerLink="users" routerLinkActive="tab-active">Users</a>
        <a role="tab" class="tab" routerLink="comments" routerLinkActive="tab-active">Comments</a>
        <a role="tab" class="tab" routerLink="threads" routerLinkActive="tab-active">Threads</a>
      </div>

      <router-outlet />
    </div>
  `,
})
export class Forum {}
