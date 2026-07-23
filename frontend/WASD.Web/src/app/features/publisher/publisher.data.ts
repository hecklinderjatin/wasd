/* ============================================================
   PUBLISHER STUDIO — MOCK DATA
   ============================================================ */

export type GameStatus = 'Approved' | 'Pending Review' | 'Rejected' | 'Draft';

export interface PublishedGame {
  id: number;
  title: string;
  genre: string;
  price: number;
  status: GameStatus;
  submittedDate: Date;
  unitsSold: number;
  coverColor: string;
  pegiRating: number;
  description: string;
}

export const MOCK_PUBLISHED_GAMES: PublishedGame[] = [
  {
    id: 1,
    title: 'Hollow Strike',
    genre: 'Action',
    price: 19.99,
    status: 'Approved',
    submittedDate: new Date('2023-03-10'),
    unitsSold: 8420,
    coverColor: 'linear-gradient(135deg, #0f0f0f 0%, #374151 60%, #6366f1 100%)',
    pegiRating: 16,
    description: 'A hand-crafted metroidvania with souls-like combat.'
  },
  {
    id: 2,
    title: 'Architect of Ruins',
    genre: 'Simulation',
    price: 29.99,
    status: 'Approved',
    submittedDate: new Date('2023-09-22'),
    unitsSold: 3140,
    coverColor: 'linear-gradient(135deg, #2d1515 0%, #7f1d1d 60%, #f59e0b 100%)',
    pegiRating: 12,
    description: 'Build and manage a cursed city on the edge of oblivion.'
  },
  {
    id: 3,
    title: 'Shadow Protocol',
    genre: 'Action',
    price: 24.99,
    status: 'Pending Review',
    submittedDate: new Date('2024-07-18'),
    unitsSold: 0,
    coverColor: 'linear-gradient(135deg, #020617 0%, #1e293b 60%, #6366f1 100%)',
    pegiRating: 18,
    description: 'A tactical stealth game set in a near-future dystopia.'
  },
  {
    id: 4,
    title: 'Crystal Frontier',
    genre: 'RPG',
    price: 14.99,
    status: 'Rejected',
    submittedDate: new Date('2024-06-01'),
    unitsSold: 0,
    coverColor: 'linear-gradient(135deg, #0c1a0c 0%, #14532d 60%, #86efac 100%)',
    pegiRating: 7,
    description: 'An open-world RPG set in a land of living crystals.'
  }
];

export const PLATFORM_FEE_PCT = 0.30;
export const PUBLISHER_PCT    = 0.70;

export const GENRES = ['Action', 'RPG', 'Strategy', 'Racing', 'Simulation', 'Horror', 'Sports', 'Adventure'];
export const PEGI_RATINGS = [3, 7, 12, 16, 18];
