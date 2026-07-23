import { Game, MOCK_GAMES } from '../store/store.data';

/* ============================================================
   LIBRARY TYPES
   ============================================================ */

export type PlayStatus = 'Playing' | 'Completed' | 'On Hold' | 'Not Started';

export interface OwnedGame {
  game: Game;
  hoursPlayed: number;
  maxHours: number;     // for the progress bar ceiling
  status: PlayStatus;
  liked: boolean;
  lastPlayed: Date | null;
  achievements: number;
  totalAchievements: number;
}

/* ============================================================
   MOCK LIBRARY DATA
   ============================================================ */

export const MOCK_LIBRARY: OwnedGame[] = [
  {
    game: MOCK_GAMES[2], // Hollow Strike
    hoursPlayed: 87,
    maxHours: 100,
    status: 'Completed',
    liked: true,
    lastPlayed: new Date('2024-07-20'),
    achievements: 42,
    totalAchievements: 50
  },
  {
    game: MOCK_GAMES[0], // Neon Abyss II
    hoursPlayed: 61,
    maxHours: 100,
    status: 'Playing',
    liked: true,
    lastPlayed: new Date('2024-07-22'),
    achievements: 18,
    totalAchievements: 40
  },
  {
    game: MOCK_GAMES[1], // Starfield: Nexus
    hoursPlayed: 34,
    maxHours: 200,
    status: 'Playing',
    liked: false,
    lastPlayed: new Date('2024-07-18'),
    achievements: 9,
    totalAchievements: 60
  },
  {
    game: MOCK_GAMES[7], // Pixel Dungeon Remaster
    hoursPlayed: 210,
    maxHours: 300,
    status: 'On Hold',
    liked: true,
    lastPlayed: new Date('2024-06-05'),
    achievements: 31,
    totalAchievements: 35
  },
  {
    game: MOCK_GAMES[3], // Grid Tactician
    hoursPlayed: 5,
    maxHours: 80,
    status: 'Not Started',
    liked: false,
    lastPlayed: null,
    achievements: 0,
    totalAchievements: 25
  },
  {
    game: MOCK_GAMES[6], // Deep Signal
    hoursPlayed: 12,
    maxHours: 20,
    status: 'Playing',
    liked: true,
    lastPlayed: new Date('2024-07-21'),
    achievements: 4,
    totalAchievements: 18
  }
];
