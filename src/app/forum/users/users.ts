import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { usersStore } from './users-store';

@Component({
  selector: 'app-users',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold">Users</h2>
      </div>
      <div class="overflow-x-auto bg-base-100 rounded-box shadow-sm">
        <table class="table table-zebra">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Username</th>
              <th>Email</th>
              <th>Company</th>
              <th>City</th>
            </tr>
          </thead>
          <tbody>
            @for (user of store.users(); track user.id) {
              <tr class="hover:bg-base-200">
                <th>{{ user.id }}</th>
                <td>{{ user.name }}</td>
                <td><span class="badge badge-ghost">{{ '@' + user.username }}</span></td>
                <td><a class="link link-primary" [href]="'mailto:' + user.email">{{ user.email }}</a></td>
                <td>{{ user.company.name }}</td>
                <td>{{ user.address.city }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class Users {
  protected readonly store = inject(usersStore);
}
