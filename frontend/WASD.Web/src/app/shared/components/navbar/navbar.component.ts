import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { StoreSearchService } from '../../../core/services/store-search.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <header class="navbar">
      <div class="container-swiss nav-container">
        <!-- Logo -->
        <a routerLink="/" class="logo">
          W<span class="accent-letter">A</span>SD
          <span class="logo-sub">ETHER STORE</span>
        </a>

        <!-- Role-driven Navigation Links -->
        <nav class="nav-links">
          <a routerLink="/store" routerLinkActive="active" class="nav-link">STORE</a>
          <a routerLink="/login" routerLinkActive="active" class="nav-link">SIGN IN</a>
          <a routerLink="/signup" routerLinkActive="active" class="nav-link">REGISTER</a>
          
          <ng-container [ngSwitch]="authService.currentRole()">
            <!-- Gamer Links -->
            <ng-container *ngSwitchCase="'User'">
              <a routerLink="/library" routerLinkActive="active" class="nav-link">MY LIBRARY</a>
              <a routerLink="/support/my-tickets" routerLinkActive="active" class="nav-link">MY COMPLAINTS</a>
            </ng-container>

            <!-- Publisher Links -->
            <ng-container *ngSwitchCase="'Publisher'">
              <a routerLink="/publisher" routerLinkActive="active" class="nav-link">PUBLISHER STUDIO</a>
            </ng-container>

            <!-- Mod Links -->
            <ng-container *ngSwitchCase="'Mod'">
              <a routerLink="/mod" routerLinkActive="active" class="nav-link">MOD QUEUE</a>
            </ng-container>

            <!-- Support Links -->
            <ng-container *ngSwitchCase="'CustomerCare'">
              <a routerLink="/support" routerLinkActive="active" class="nav-link">SUPPORT DESK</a>
            </ng-container>

            <!-- Admin Links -->
            <ng-container *ngSwitchCase="'Admin'">
              <a routerLink="/admin" routerLinkActive="active" class="nav-link">ADMIN CONTROL</a>
            </ng-container>
          </ng-container>
        </nav>

        <!-- Global Search Bar — center of navbar -->
        <div class="nav-center">
          <div class="nav-search-wrap">
            <span class="nav-search-icon">&#128269;</span>
            <input
              id="nav-search-input"
              type="text"
              class="nav-search-input"
              placeholder="Search games, genres, publishers..."
              [ngModel]="search.query()"
              (ngModelChange)="onSearch($event)"
              autocomplete="off" />
            <button class="nav-search-clear" *ngIf="search.query()" (click)="clearSearch()" title="Clear">&#10005;</button>
          </div>
        </div>

        <!-- Right Side Widgets -->
        <div class="nav-actions">
          <!-- Gamer / User Wallet -->
          <div *ngIf="authService.currentRole() === 'User'" class="wallet-badge">
            <span class="wallet-label">BALANCE</span>
            <span class="wallet-amount">₹{{ authService.currentUser().walletBalance | number:'1.2-2' }}</span>
          </div>

          <!-- Role Identity Badge -->
          <div class="role-badge">
            {{ authService.currentUser().roleCode }} {{ authService.currentRole() }}
          </div>

          <!-- Logout Button -->
          <button class="logout-btn" (click)="onLogout()" title="Sign out of current account">
            [LOGOUT]
          </button>

          <!-- Light/Dark Theme Switcher (No Emojis) -->
          <button class="theme-toggle-btn" (click)="themeService.toggleTheme()">
            <span *ngIf="themeService.currentTheme() === 'light'">MODE: DARK</span>
            <span *ngIf="themeService.currentTheme() === 'dark'">MODE: LIGHT</span>
          </button>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      height: 64px;
      background-color: var(--color-bg);
      border-bottom: var(--border-width) solid var(--color-border);
      display: flex;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 999;
      transition: background-color var(--transition-base), border-color var(--transition-base);
    }

    .nav-container {
      display: flex;
      align-items: center;
      gap: 16px;
      justify-content: space-between;
      width: 100%;
    }

    .nav-center {
      flex: 1;
      display: flex;
      justify-content: center;
      padding: 0 16px;
    }

    .logo {
      font-size: var(--text-2xl);
      font-weight: 900;
      text-decoration: none;
      color: var(--color-fg);
      letter-spacing: -0.04em;
      display: flex;
      align-items: baseline;
      gap: 6px;
    }

    .accent-letter {
      color: var(--color-accent);
    }

    .logo-sub {
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--color-accent-bright);
    }

    .nav-links {
      display: flex;
      gap: var(--space-6);
      height: 64px;
      align-items: center;
    }

    /* --- Navbar Search Bar --- */
    .nav-search-wrap {
      display: flex;
      align-items: center;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: 9999px;
      padding: 0 14px;
      gap: 8px;
      width: 100%;
      max-width: 360px;
      height: 38px;
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }

    .nav-search-wrap:focus-within {
      border-color: var(--color-accent);
      box-shadow: 0 0 0 3px rgba(77, 163, 255, 0.18);
    }

    .nav-search-icon {
      font-size: 14px;
      color: var(--color-fg-muted);
      flex-shrink: 0;
    }

    .nav-search-input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: var(--color-fg);
      font-size: 13px;
      font-family: inherit;
    }

    .nav-search-input::placeholder {
      color: var(--color-fg-subtle);
      font-size: 12px;
    }

    .nav-search-clear {
      background: transparent;
      border: none;
      color: var(--color-fg-muted);
      cursor: pointer;
      font-size: 12px;
      line-height: 1;
      padding: 2px 3px;
      border-radius: 50%;
    }

    .nav-search-clear:hover { color: var(--color-danger, #FF6868); }

    .nav-link {
      color: var(--color-fg);
      text-decoration: none;
      font-weight: 700;
      font-size: var(--text-sm);
      letter-spacing: 0.05em;
      text-transform: uppercase;
      height: 100%;
      display: flex;
      align-items: center;
      padding: 0 var(--space-2);
      border-bottom: 2px solid transparent;
      transition: color var(--transition-fast), border-color var(--transition-fast);
    }

    .nav-link:hover {
      color: var(--color-accent-bright);
    }

    .nav-link.active {
      color: var(--color-accent-bright);
      border-bottom-color: var(--color-accent);
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }

    .wallet-badge {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      padding: var(--space-1) var(--space-3);
      border: var(--border-width) solid var(--color-border);
      background-color: var(--color-muted);
    }

    .wallet-label {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--color-muted-fg);
      text-transform: uppercase;
    }

    .wallet-amount {
      font-weight: 900;
      font-size: var(--text-sm);
      color: var(--color-fg);
      font-variant-numeric: tabular-nums;
    }

    .role-badge {
      padding: var(--space-1) var(--space-3);
      font-size: var(--text-xs);
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      border: 1px solid var(--color-border);
      background-color: var(--color-card);
      color: var(--color-accent);
    }

    .logout-btn {
      height: 36px;
      padding: 0 var(--space-3);
      background-color: transparent;
      color: var(--color-danger, #FF6868);
      border: 1px solid var(--color-danger, #FF6868);
      font-family: var(--font-mono, monospace);
      font-size: var(--text-xs);
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .logout-btn:hover {
      background-color: var(--color-danger, #FF6868);
      color: #FFFFFF;
    }

    .theme-toggle-btn {
      height: 36px;
      padding: 0 var(--space-3);
      background-color: var(--color-accent);
      color: #FFFFFF;
      border: var(--border-width) solid var(--color-accent);
      font-family: inherit;
      font-size: var(--text-xs);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: background-color var(--transition-fast), color var(--transition-fast);
    }

    .theme-toggle-btn:hover {
      background-color: var(--color-accent-bright);
      color: #000000;
      border-color: var(--color-accent-bright);
    }

    @media (max-width: 768px) {
      .nav-links {
        display: none;
      }
    }
  `]
})
export class NavbarComponent {
  public authService = inject(AuthService);
  public themeService = inject(ThemeService);
  public search = inject(StoreSearchService);
  private router = inject(Router);

  onSearch(q: string): void {
    this.search.query.set(q);
    // Navigate to store if not already there
    if (!this.router.url.startsWith('/store')) {
      this.router.navigate(['/store']);
    }
  }

  clearSearch(): void {
    this.search.query.set('');
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
