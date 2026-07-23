/* ============================================================
   MOD REVIEW PORTAL — MOCK DATA
   ============================================================ */

export type ModReviewStatus = 'Pending' | 'Approved' | 'Rejected';

export interface PendingReviewItem {
  id: number;
  title: string;
  publisher: string;
  genre: string;
  proposedPrice: number;
  submittedDate: Date;
  pegiRating: number;
  description: string;
  tags: string[];
  coverColor: string;
  status: ModReviewStatus;
  notes?: string;
}

export const MOCK_MOD_REVIEWS: PendingReviewItem[] = [
  {
    id: 101,
    title: 'Shadow Protocol',
    publisher: 'Studio Alpha',
    genre: 'Action',
    proposedPrice: 24.99,
    submittedDate: new Date('2024-07-18'),
    pegiRating: 18,
    description: 'A tactical stealth game set in a near-future dystopia. Features realistic combat simulation and complex AI surveillance systems.',
    tags: ['Stealth', 'Tactical', 'Cyberpunk'],
    coverColor: 'linear-gradient(135deg, #020617 0%, #1e293b 60%, #6366f1 100%)',
    status: 'Pending'
  },
  {
    id: 102,
    title: 'Aetheria Chronicles',
    publisher: 'Mystic Games',
    genre: 'RPG',
    proposedPrice: 39.99,
    submittedDate: new Date('2024-07-20'),
    pegiRating: 12,
    description: 'An open-world fantasy RPG featuring elemental magic systems, companion relationships, and branching storyline choices.',
    tags: ['Fantasy', 'Open World', 'Story-Rich'],
    coverColor: 'linear-gradient(135deg, #1e1b4b 0%, #4338ca 60%, #a855f7 100%)',
    status: 'Pending'
  },
  {
    id: 103,
    title: 'Quantum Drift',
    publisher: 'VelocityLabs',
    genre: 'Racing',
    proposedPrice: 14.99,
    submittedDate: new Date('2024-07-21'),
    pegiRating: 3,
    description: 'High-speed arcade racing through dimensional rift tracks. Features instant vehicle customization and online leaderboard support.',
    tags: ['Arcade', 'High-Speed', 'Sci-Fi'],
    coverColor: 'linear-gradient(135deg, #064e3b 0%, #059669 60%, #34d399 100%)',
    status: 'Pending'
  },
  {
    id: 104,
    title: 'Crystal Frontier',
    publisher: 'PixelForge',
    genre: 'RPG',
    proposedPrice: 14.99,
    submittedDate: new Date('2024-06-01'),
    pegiRating: 7,
    description: 'An open-world RPG set in a land of living crystals.',
    tags: ['RPG', 'Pixel', 'Exploration'],
    coverColor: 'linear-gradient(135deg, #0c1a0c 0%, #14532d 60%, #86efac 100%)',
    status: 'Rejected',
    notes: 'Incomplete localization files and unstable build crashes on startup.'
  },
  {
    id: 105,
    title: 'Neon Abyss II',
    publisher: 'Team17',
    genre: 'Action',
    proposedPrice: 24.99,
    submittedDate: new Date('2024-05-12'),
    pegiRating: 16,
    description: 'Procedurally generated underworld rogue-like platformer.',
    tags: ['Roguelike', 'Platformer', 'Action'],
    coverColor: 'linear-gradient(135deg, #1a0533 0%, #6d28d9 60%, #f59e0b 100%)',
    status: 'Approved',
    notes: 'Content verified compliant with PEGI 16 guidelines.'
  }
];

export const PEGI_OPTIONS = [3, 7, 12, 16, 18];
