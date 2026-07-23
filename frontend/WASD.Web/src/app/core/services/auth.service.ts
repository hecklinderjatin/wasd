import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/* ============================================================
   TYPES
   ============================================================ */

export type UserRole = 'User' | 'Publisher' | 'Mod' | 'CustomerCare' | 'Admin';

export interface UserProfile {
  id: string;
  displayName: string;
  username: string;
  email: string;
  role: UserRole;
  roleCode: string;
  walletBalance: number;
  age?: number;
  gender?: string;
  avatarUrl?: string;
  bio?: string;
  joinedDate?: string;
  favoriteGenre?: string;
  twoFactorEnabled?: boolean;
  emailNotifications?: boolean;
  publicProfile?: boolean;

  // Role-Specific Fields
  // Gamer
  gamesOwnedCount?: number;
  playerLevel?: number;
  playtimeHours?: number;
  // Publisher
  studioName?: string;
  businessTaxId?: string;
  publishedCount?: number;
  totalRevenue?: number;
  isPublisherFeePaid?: boolean;
  // Mod
  moderatedCount?: number;
  reputationScore?: number;
  modClearance?: string;
  // CustomerCare
  agentId?: string;
  resolvedTicketsCount?: number;
  csatRating?: number;
  shiftStatus?: 'Online' | 'Away' | 'In Break' | 'Offline';
  queueSpecialty?: string;
  // Admin
  rootClearance?: string;
  systemHealthIndex?: number;
  auditKey?: string;
}

export interface AuthResponseDto {
  token: string;
  userId: string;
  email: string;
  fullName: string;
  role: string;
  avatarUrl: string;
  walletBalance: number;
  isPublisherFeePaid: boolean;
}

const ROLE_CODE: Record<UserRole, string> = {
  User:         '[USER]',
  Publisher:    '[PUB]',
  Mod:          '[MOD]',
  CustomerCare: '[CC]',
  Admin:        '[ADMIN]'
};

export const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80'
];

const DEMO_USERS: Record<UserRole, UserProfile> = {
  User: {
    id: 'demo-user',
    displayName: 'Demo Gamer',
    username: 'wasd_legend',
    email: 'gamer@wasd.gg',
    role: 'User',
    roleCode: '[USER]',
    walletBalance: 42.50,
    age: 24,
    gender: 'Non-Binary',
    avatarUrl: PRESET_AVATARS[0],
    bio: 'Casual roguelike enthusiast & competitive FPS player. Building the ultimate game library.',
    joinedDate: '2024-01-15',
    favoriteGenre: 'Action Roguelike',
    twoFactorEnabled: true,
    emailNotifications: true,
    publicProfile: true,
    gamesOwnedCount: 14,
    playerLevel: 28,
    playtimeHours: 342
  },
  Publisher: {
    id: 'demo-pub',
    displayName: 'Studio Alpha',
    username: 'studio_alpha_official',
    email: 'studio@wasd.gg',
    role: 'Publisher',
    roleCode: '[PUB]',
    walletBalance: 1240.00,
    age: 30,
    gender: 'Prefer not to say',
    avatarUrl: PRESET_AVATARS[1],
    bio: 'Indie game publishing house creating next-gen cyberpunk roguelikes.',
    joinedDate: '2023-09-01',
    favoriteGenre: 'RPG',
    twoFactorEnabled: true,
    emailNotifications: true,
    publicProfile: true,
    studioName: 'Studio Alpha Games LLC',
    businessTaxId: 'US-884920-WASD',
    publishedCount: 6,
    totalRevenue: 48920.00,
    isPublisherFeePaid: true
  },
  Mod: {
    id: 'demo-mod',
    displayName: 'ModBot Zero',
    username: 'mod_zero',
    email: 'mod@wasd.gg',
    role: 'Mod',
    roleCode: '[MOD]',
    walletBalance: 0,
    age: 28,
    gender: 'Male',
    avatarUrl: PRESET_AVATARS[2],
    bio: 'Community safety & game submission content reviewer.',
    joinedDate: '2023-11-10',
    favoriteGenre: 'Strategy',
    twoFactorEnabled: true,
    emailNotifications: false,
    publicProfile: false,
    moderatedCount: 412,
    reputationScore: 99.4,
    modClearance: 'Senior Moderator (Tier 3)'
  },
  CustomerCare: {
    id: 'demo-cc',
    displayName: 'Support Agent',
    username: 'support_hero',
    email: 'support@wasd.gg',
    role: 'CustomerCare',
    roleCode: '[CC]',
    walletBalance: 0,
    age: 26,
    gender: 'Female',
    avatarUrl: PRESET_AVATARS[3],
    bio: 'Here 24/7 to resolve player tickets, billing queries & account issues.',
    joinedDate: '2024-02-01',
    favoriteGenre: 'Co-op',
    twoFactorEnabled: true,
    emailNotifications: true,
    publicProfile: false,
    agentId: 'CC-AGENT-09',
    resolvedTicketsCount: 854,
    csatRating: 4.9,
    shiftStatus: 'Online',
    queueSpecialty: 'Billing & Account Recovery'
  },
  Admin: {
    id: 'demo-admin',
    displayName: 'Super Admin',
    username: 'root_admin',
    email: 'admin@wasd.gg',
    role: 'Admin',
    roleCode: '[ADMIN]',
    walletBalance: 0,
    age: 32,
    gender: 'Male',
    avatarUrl: PRESET_AVATARS[4],
    bio: 'Platform architect & master system administrator.',
    joinedDate: '2023-01-01',
    favoriteGenre: 'All',
    twoFactorEnabled: true,
    emailNotifications: true,
    publicProfile: true,
    rootClearance: 'Level 5 (Master Root Authority)',
    systemHealthIndex: 99.9,
    auditKey: 'SEC-ADMIN-990-KEY'
  }
};

/* ============================================================
   SERVICE
   ============================================================ */

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private _user = signal<UserProfile>(DEMO_USERS.User);

  readonly currentUser   = this._user.asReadonly();
  readonly currentRole   = computed(() => this._user().role);
  readonly currentRoleCode = computed(() => this._user().roleCode);
  readonly walletBalance = computed(() => this._user().walletBalance);
  readonly isAdmin       = computed(() => this._user().role === 'Admin');
  readonly isMod         = computed(() => this._user().role === 'Mod');
  readonly isPublisher   = computed(() => this._user().role === 'Publisher');

  readonly demoPersonas = DEMO_USERS;

  constructor() {
    // Perform initial quick-login as User persona to get initial JWT
    this.switchPersona('User');
  }

  login(email: string, password: string) {
    return this.http.post<AuthResponseDto>(`${environment.apiUrl}/auth/login`, { email, password });
  }

  register(data: { email: string; password: string; fullName: string; role: string; securityKey?: string; studioName?: string }) {
    return this.http.post<AuthResponseDto>(`${environment.apiUrl}/auth/register`, data);
  }

  handleAuthResponse(res: AuthResponseDto): void {
    this.setToken(res.token);
    const mappedRole = (res.role as UserRole) || 'User';
    const demoDefaults = DEMO_USERS[mappedRole];
    this._user.set({
      id: res.userId,
      displayName: res.fullName || res.email,
      username: (res.email || 'user').split('@')[0],
      email: res.email,
      role: mappedRole,
      roleCode: ROLE_CODE[mappedRole] || '[USER]',
      walletBalance: res.walletBalance,
      age: demoDefaults.age || 24,
      gender: demoDefaults.gender || 'Prefer not to say',
      avatarUrl: res.avatarUrl || demoDefaults.avatarUrl || PRESET_AVATARS[0],
      bio: demoDefaults.bio || 'Gamer at WASD Ether Store',
      joinedDate: demoDefaults.joinedDate || '2024-01-01',
      favoriteGenre: demoDefaults.favoriteGenre || 'Action',
      twoFactorEnabled: demoDefaults.twoFactorEnabled ?? true,
      emailNotifications: demoDefaults.emailNotifications ?? true,
      publicProfile: demoDefaults.publicProfile ?? true
    });
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('wasd_token');
  }

  switchPersona(role: UserRole): void {
    const roleSlug = role.toLowerCase();
    this.http.post<AuthResponseDto>(`${environment.apiUrl}/auth/quick-login/${roleSlug}`, {}).subscribe({
      next: (res) => {
        this.handleAuthResponse(res);
      },
      error: (err) => {
        console.warn('[AuthService] Backend unavailable, using local demo fallback persona:', err.message);
        this._user.set(DEMO_USERS[role]);
      }
    });
  }

  roleCode(role: UserRole): string {
    return ROLE_CODE[role];
  }

  setToken(token: string): void {
    localStorage.setItem('wasd_token', token);
  }

  clearToken(): void {
    localStorage.removeItem('wasd_token');
  }

  updateProfile(changes: Partial<UserProfile>): void {
    this._user.update(current => ({
      ...current,
      ...changes
    }));
  }

  rechargeWallet(amount: number): void {
    if (amount <= 0) return;
    this._user.update(current => ({
      ...current,
      walletBalance: current.walletBalance + amount
    }));
  }

  changePassword(oldPass: string, newPass: string): Promise<{ success: boolean; message: string }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!oldPass) {
          resolve({ success: false, message: 'Please enter your current password.' });
        } else if (newPass.length < 6) {
          resolve({ success: false, message: 'New password must be at least 6 characters long.' });
        } else {
          resolve({ success: true, message: 'Password updated successfully!' });
        }
      }, 500);
    });
  }

  logout(): void {
    this.clearToken();
    this._user.set(DEMO_USERS.User);
  }
}
