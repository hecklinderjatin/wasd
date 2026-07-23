import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { FaultyTerminalComponent } from '../../../shared/components/faulty-terminal/faulty-terminal.component';

export type RoleTab = 'User' | 'Publisher' | 'Mod' | 'CustomerCare' | 'Admin';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, FaultyTerminalComponent],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  activeRole = signal<RoleTab>('User');
  fullName = signal('');
  studioName = signal('');
  email = signal('');
  password = signal('');
  confirmPassword = signal('');
  securityKey = signal('');

  errorMessage = signal<string | null>(null);
  isLoading = signal(false);

  setRole(role: RoleTab): void {
    this.activeRole.set(role);
    this.errorMessage.set(null);
  }

  onSubmit(): void {
    if (!this.email() || !this.password()) {
      this.errorMessage.set('Please fill out all required fields.');
      return;
    }

    if (this.password() !== this.confirmPassword()) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }

    if (this.password().length < 6) {
      this.errorMessage.set('Password must be at least 6 characters long.');
      return;
    }

    const current = this.activeRole();

    // Specific field checks per role
    if (current === 'Publisher' && !this.studioName() && !this.fullName()) {
      this.errorMessage.set('Please enter your Studio or Company name.');
      return;
    }

    if ((current === 'Admin' || current === 'Mod' || current === 'CustomerCare') && !this.securityKey()) {
      this.errorMessage.set(`Security verification key required for ${current} registration.`);
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const payload = {
      email: this.email(),
      password: this.password(),
      fullName: current === 'Publisher' ? (this.studioName() || this.fullName()) : this.fullName(),
      role: current,
      securityKey: this.securityKey(),
      studioName: this.studioName()
    };

    this.auth.register(payload).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.auth.handleAuthResponse(res);

        // Route to specific role portal after registration
        const routeMap: Record<RoleTab, string> = {
          User: '/store',
          Publisher: '/publisher',
          Mod: '/mod',
          CustomerCare: '/support',
          Admin: '/admin'
        };
        this.router.navigate([routeMap[current]]);
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err?.error?.message || err?.error?.errors?.[0] || 'Registration failed. Please check your inputs.';
        this.errorMessage.set(msg);
      }
    });
  }
}
