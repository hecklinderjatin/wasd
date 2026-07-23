import { Component, inject, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, RouterLinkActive, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService, UserRole } from './core/services/auth.service';
import { StoreSearchService } from './core/services/store-search.service';

interface NavItem {
  label: string;
  href: string;
  roles: UserRole[] | 'all';  // 'all' = accessible to every role
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  protected auth = inject(AuthService);
  protected storeSearch = inject(StoreSearchService);
  private route  = inject(ActivatedRoute);
  private router = inject(Router);

  showDeniedToast = false;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  readonly roles: UserRole[] = ['User', 'Publisher', 'Mod', 'CustomerCare', 'Admin'];

  readonly roleLabels: Record<UserRole, string> = {
    User:         'Gamer',
    Publisher:    'Publisher',
    Mod:          'Moderator',
    CustomerCare: 'Support',
    Admin:        'Admin'
  };

  private readonly ALL_NAV: NavItem[] = [
    { label: 'Store',         href: '/store',             roles: 'all' },
    { label: 'Library',       href: '/library',           roles: 'all' },
    { label: 'My Complaints', href: '/support/my-tickets', roles: 'all' },
    { label: 'Profile',       href: '/profile',           roles: 'all' },
    { label: 'Sign In',       href: '/login',             roles: 'all' },
    { label: 'Register',      href: '/signup',            roles: 'all' },
    { label: 'Publisher',     href: '/publisher',         roles: ['Publisher', 'Admin'] },
    { label: 'Mod Queue',     href: '/mod',               roles: ['Mod', 'Admin'] },
    { label: 'Support Desk',  href: '/support',           roles: ['CustomerCare', 'Admin'] },
    { label: 'Admin',         href: '/admin',             roles: ['Admin'] }
  ];

  /** Only show nav links the current role can actually reach */
  readonly visibleNav = computed(() => {
    const role = this.auth.currentRole();
    return this.ALL_NAV.filter(item =>
      item.roles === 'all' || item.roles.includes(role)
    );
  });

  onLogout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  /** Show wallet only for roles that have one */
  readonly showWallet = computed(() =>
    this.auth.currentRole() === 'User' || this.auth.currentRole() === 'Publisher'
  );

  ngOnInit(): void {
    // Listen for ?denied=1 query param set by the RoleGuard
    this.route.queryParamMap.subscribe(params => {
      if (params.get('denied') === '1') {
        this.triggerDeniedToast();
        // Clean up the URL
        this.router.navigate([], {
          queryParams: { denied: null },
          queryParamsHandling: 'merge',
          replaceUrl: true
        });
      }
    });
  }

  onNavSearch(q: string): void {
    this.storeSearch.query.set(q);
    if (!this.router.url.startsWith('/store')) {
      this.router.navigate(['/store']);
    }
  }

  clearNavSearch(): void {
    this.storeSearch.query.set('');
  }

  isPublicHome(): boolean {
    return this.router.url === '/';
  }

  private triggerDeniedToast(): void {
    this.showDeniedToast = true;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.showDeniedToast = false;
    }, 3500);
  }
}
