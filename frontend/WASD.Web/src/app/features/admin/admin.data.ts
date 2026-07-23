/* ============================================================
   ADMIN CONTROL PANEL — MOCK DATA
   ============================================================ */

import { UserRole } from '../../core/services/auth.service';

export interface ManagedUser {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  isLocked: boolean;
  registeredDate: Date;
  lastLogin: Date;
  walletBalance: number;
}

export const MOCK_USERS: ManagedUser[] = [
  {
    id: 'USR-001',
    displayName: 'Demo Gamer',
    email: 'gamer@wasd.gg',
    role: 'User',
    isLocked: false,
    registeredDate: new Date('2023-01-15'),
    lastLogin: new Date('2024-07-23'),
    walletBalance: 42.50
  },
  {
    id: 'USR-002',
    displayName: 'Studio Alpha',
    email: 'studio@wasd.gg',
    role: 'Publisher',
    isLocked: false,
    registeredDate: new Date('2023-02-10'),
    lastLogin: new Date('2024-07-22'),
    walletBalance: 1240.00
  },
  {
    id: 'USR-003',
    displayName: 'ModBot Zero',
    email: 'mod@wasd.gg',
    role: 'Mod',
    isLocked: false,
    registeredDate: new Date('2023-03-01'),
    lastLogin: new Date('2024-07-23'),
    walletBalance: 0
  },
  {
    id: 'USR-004',
    displayName: 'Support Agent',
    email: 'support@wasd.gg',
    role: 'CustomerCare',
    isLocked: false,
    registeredDate: new Date('2023-04-12'),
    lastLogin: new Date('2024-07-21'),
    walletBalance: 0
  },
  {
    id: 'USR-005',
    displayName: 'Super Admin',
    email: 'admin@wasd.gg',
    role: 'Admin',
    isLocked: false,
    registeredDate: new Date('2022-12-01'),
    lastLogin: new Date('2024-07-23'),
    walletBalance: 0
  },
  {
    id: 'USR-006',
    displayName: 'BadActor99',
    email: 'banned@cheater.net',
    role: 'User',
    isLocked: true,
    registeredDate: new Date('2024-05-19'),
    lastLogin: new Date('2024-06-02'),
    walletBalance: 0.00
  }
];

export interface PlatformMetrics {
  totalGrossRevenue: number;
  platformCut30Pct: number;
  totalPublishersPayout: number;
  totalActiveUsers: number;
  totalGamesPublished: number;
  pendingModReviews: number;
  openTicketsCount: number;
}

export const MOCK_METRICS: PlatformMetrics = {
  totalGrossRevenue: 489500.00,
  platformCut30Pct: 146850.00,
  totalPublishersPayout: 342650.00,
  totalActiveUsers: 14250,
  totalGamesPublished: 128,
  pendingModReviews: 3,
  openTicketsCount: 1
};
