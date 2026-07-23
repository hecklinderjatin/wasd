import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, UserRole } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { ManagedUser, MOCK_USERS, MOCK_METRICS } from './admin.data';
import { FaultyTerminalComponent } from '../../shared/components/faulty-terminal/faulty-terminal.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, DecimalPipe, FormsModule, FaultyTerminalComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent {
  auth = inject(AuthService);
  private api = inject(ApiService);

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

  /* ---------- Live dashboard stats (derived from managed users) ---------- */
  readonly totalUsers   = computed(() => this.users().length);
  readonly lockedUsers  = computed(() => this.users().filter(u => u.isLocked).length);
  readonly activeUsers  = computed(() => this.users().filter(u => !u.isLocked).length);
  readonly totalWallet  = computed(() => this.users().reduce((s, u) => s + u.walletBalance, 0));

  /** Role distribution for the dashboard overview */
  readonly roleDistribution = computed(() =>
    this.availableRoles.map(role => ({
      role,
      count: this.users().filter(u => u.role === role).length
    }))
  );

  /* ---------- Admin actions ---------- */
  actionMessage = signal<string>('');

  private flash(msg: string): void {
    this.actionMessage.set(msg);
    setTimeout(() => this.actionMessage.set(''), 2600);
  }

  changeRole(user: ManagedUser, newRole: UserRole): void {
    this.users.update(list =>
      list.map(u => u.id === user.id ? { ...u, role: newRole } : u)
    );
    this.flash(`ROLE UPDATED // ${user.id} -> ${newRole.toUpperCase()}`);
  }

  /** Activate or deactivate a user account (isLocked === deactivated). */
  toggleLock(user: ManagedUser): void {
    const willBeActive = user.isLocked; // currently locked -> activating
    this.users.update(list =>
      list.map(u => u.id === user.id ? { ...u, isLocked: !u.isLocked } : u)
    );
    this.flash(`${willBeActive ? 'ACTIVATED' : 'DEACTIVATED'} // ${user.id}`);

    // Persist to backend (demo-safe: local state already updated on failure)
    this.api.put(`admin/users/${user.id}/status`, { isActive: willBeActive })
      .subscribe({ next: () => {}, error: () => {} });
  }

  /** Credit or debit a user's wallet (admin power) */
  adjustWallet(user: ManagedUser, amount: number): void {
    if (!amount) return;
    this.users.update(list =>
      list.map(u => u.id === user.id
        ? { ...u, walletBalance: Math.max(0, u.walletBalance + amount) }
        : u)
    );
    this.flash(`WALLET ${amount > 0 ? 'CREDITED' : 'DEBITED'} // ${user.id} ${amount > 0 ? '+' : ''}${amount}`);
  }

  /** Force-reset a user's wallet to zero */
  resetWallet(user: ManagedUser): void {
    this.users.update(list =>
      list.map(u => u.id === user.id ? { ...u, walletBalance: 0 } : u)
    );
    this.flash(`WALLET RESET // ${user.id}`);
  }

  /** Remove a user account entirely (admin power) */
  removeUser(user: ManagedUser): void {
    this.users.update(list => list.filter(u => u.id !== user.id));
    this.flash(`ACCOUNT REMOVED // ${user.id}`);
    this.api.delete(`admin/users/${user.id}`)
      .subscribe({ next: () => {}, error: () => {} });
  }

  /** Trigger a password-reset dispatch (flagged, no backend) */
  forcePasswordReset(user: ManagedUser): void {
    this.flash(`PASSWORD RESET LINK DISPATCHED // ${user.email}`);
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
