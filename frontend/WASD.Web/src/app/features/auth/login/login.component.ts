import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { FaultyTerminalComponent } from '../../../shared/components/faulty-terminal/faulty-terminal.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, FaultyTerminalComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = signal('gamer@wasd.gg');
  password = signal('Password123!');
  errorMessage = signal<string | null>(null);
  isLoading = signal(false);

  onSubmit(): void {
    if (!this.email() || !this.password()) {
      this.errorMessage.set('Please provide both email and password.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.auth.login(this.email(), this.password()).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.auth.handleAuthResponse(res);
        this.router.navigate(['/store']);
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err?.error?.message || 'Invalid login credentials. Please try again.';
        this.errorMessage.set(msg);
      }
    });
  }

  quickFill(demoRole: 'gamer' | 'publisher' | 'admin' | 'mod' | 'support'): void {
    const map = {
      gamer: { email: 'gamer@wasd.gg', pass: 'Password123!' },
      publisher: { email: 'studio@wasd.gg', pass: 'Password123!' },
      admin: { email: 'admin@wasd.gg', pass: 'Password123!' },
      mod: { email: 'mod@wasd.gg', pass: 'Password123!' },
      support: { email: 'support@wasd.gg', pass: 'Password123!' }
    };
    this.email.set(map[demoRole].email);
    this.password.set(map[demoRole].pass);
  }
}
