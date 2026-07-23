import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, UserRole } from '../../core/services/auth.service';
import { ManagedUser, MOCK_USERS, MOCK_METRICS } from './admin.data';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, DecimalPipe, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent {
  auth = inject(AuthService);

  users = signal<ManagedUser[]>([...MOCK_USERS]);
  metrics = MOCK_METRICS;

  searchQuery = signal<string>('');
  roleFilter = signal<'All' | UserRole>('All');

  readonly availableRoles: UserRole[] = ['User', 'Publisher', 'Mod', 'CustomerCare', 'Admin'];

  readonly filteredUsers = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const role = this.roleFilter();

    return this.users().filter(u => {
      const matchesSearch = !q || u.displayName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.id.toLowerCase().includes(q);
      const matchesRole = role === 'All' || u.role === role;
      return matchesSearch && matchesRole;
    });
  });

  changeRole(user: ManagedUser, newRole: UserRole): void {
    this.users.update(list =>
      list.map(u => u.id === user.id ? { ...u, role: newRole } : u)
    );
  }

  toggleLock(user: ManagedUser): void {
    this.users.update(list =>
      list.map(u => u.id === user.id ? { ...u, isLocked: !u.isLocked } : u)
    );
  }

  roleBadgeClass(role: UserRole): string {
    switch (role) {
      case 'Admin':        return 'role-badge-admin';
      case 'Mod':          return 'role-badge-mod';
      case 'Publisher':    return 'role-badge-publisher';
      case 'CustomerCare': return 'role-badge-support';
      case 'User':         return 'role-badge-user';
    }
  }
}
