import { Injectable, signal, computed } from '@angular/core';

/* ============================================================
   GAME MODEL
   ============================================================ */

export interface Game {
  id: string | number;
  title: string;
  publisher: string;
  genre: string;
  tags: string[];
  price: number;
  rating: number;        // 1–5
  ratingCount: number;
  description: string;
  releaseYear: number;
  featured: boolean;
  coverColor: string;    // gradient used as placeholder cover
  backendId?: string;
}

export interface CartItem {
  game: Game;
  quantity: number;
}

/* ============================================================
   MOCK GAME DATA
   ============================================================ */

export const MOCK_GAMES: Game[] = [
  {
    id: 1,
    title: 'Neon Abyss II',
    publisher: 'Team17',
    genre: 'Action',
    tags: ['Roguelike', 'Platformer', 'Dark'],
    price: 24.99,
    rating: 4.5,
    ratingCount: 3812,
    description: 'Descend into a procedurally generated underworld armed with an ever-evolving arsenal. Collect divine relics, unlock chaos-driven synergies, and fight your way to the final boss.',
    releaseYear: 2024,
    featured: true,
    coverColor: 'linear-gradient(135deg, #1a0533 0%, #6d28d9 60%, #f59e0b 100%)'
  },
  {
    id: 2,
    title: 'Starfield: Nexus',
    publisher: 'Bethesda',
    genre: 'RPG',
    tags: ['Space', 'Open World', 'Sci-Fi'],
    price: 59.99,
    rating: 4,
    ratingCount: 18203,
    description: 'Explore 1000+ planets across multiple star systems. Build your ship, assemble your crew, and uncover an ancient conspiracy that spans the entire galaxy.',
    releaseYear: 2024,
    featured: true,
    coverColor: 'linear-gradient(135deg, #0a0914 0%, #1e3a5f 60%, #3b82f6 100%)'
  },
  {
    id: 3,
    title: 'Hollow Strike',
    publisher: 'Studio Alpha',
    genre: 'Action',
    tags: ['Metroidvania', 'Souls-like', 'Pixel'],
    price: 19.99,
    rating: 5,
    ratingCount: 6540,
    description: 'A hand-crafted metroidvania with souls-like combat. Every death teaches. Every victory earns. Discover the truth behind the Hollow Kingdom.',
    releaseYear: 2023,
    featured: true,
    coverColor: 'linear-gradient(135deg, #0f0f0f 0%, #374151 60%, #6366f1 100%)'
  },
  {
    id: 4,
    title: 'Grid Tactician',
    publisher: 'PixelForge',
    genre: 'Strategy',
    tags: ['Turn-Based', 'Tactics', 'Military'],
    price: 34.99,
    rating: 4,
    ratingCount: 2291,
    description: 'Command squads on a hex grid across 50 hand-crafted missions. Research tech, manage supply lines, and outsmart AI commanders.',
    releaseYear: 2023,
    featured: false,
    coverColor: 'linear-gradient(135deg, #052e16 0%, #16a34a 60%, #86efac 100%)'
  },
  {
    id: 5,
    title: 'Void Racer X',
    publisher: 'VelocityLabs',
    genre: 'Racing',
    tags: ['Arcade', 'Sci-Fi', 'Multiplayer'],
    price: 14.99,
    rating: 3.5,
    ratingCount: 1104,
    description: 'Anti-gravity racing at 800 km/h through asteroid belts and space stations. 24-player online races with real-time physics destruction.',
    releaseYear: 2024,
    featured: false,
    coverColor: 'linear-gradient(135deg, #170a2e 0%, #9333ea 60%, #ec4899 100%)'
  },
  {
    id: 6,
    title: 'Architect of Ruins',
    publisher: 'Studio Alpha',
    genre: 'Simulation',
    tags: ['City Builder', 'Survival', 'Dark Fantasy'],
    price: 29.99,
    rating: 4.5,
    ratingCount: 4820,
    description: 'Build and manage a cursed city on the edge of oblivion. Manage citizen morale, fend off monster raids, and uncover relics buried beneath your streets.',
    releaseYear: 2023,
    featured: false,
    coverColor: 'linear-gradient(135deg, #2d1515 0%, #7f1d1d 60%, #f59e0b 100%)'
  },
  {
    id: 7,
    title: 'Deep Signal',
    publisher: 'Obsidian',
    genre: 'Horror',
    tags: ['Psychological', 'Stealth', 'Narrative'],
    price: 39.99,
    rating: 4,
    ratingCount: 9312,
    description: 'A first-person psychological horror game set aboard an abandoned deep-sea research station. The signal you followed here was not human.',
    releaseYear: 2024,
    featured: false,
    coverColor: 'linear-gradient(135deg, #020617 0%, #1e293b 60%, #06b6d4 100%)'
  },
  {
    id: 8,
    title: 'Pixel Dungeon Remaster',
    publisher: 'RetroWave',
    genre: 'RPG',
    tags: ['Roguelike', 'Dungeon Crawler', 'Retro'],
    price: 9.99,
    rating: 5,
    ratingCount: 22180,
    description: 'The classic dungeon crawler rebuilt from the ground up. 200+ items, procedural dungeons, and 6 distinct hero classes. Now with co-op.',
    releaseYear: 2023,
    featured: false,
    coverColor: 'linear-gradient(135deg, #1c1917 0%, #a16207 60%, #fde68a 100%)'
  }
];

/* ============================================================
   CART SERVICE
   ============================================================ */

@Injectable({ providedIn: 'root' })
export class CartService {
  private _items = signal<CartItem[]>([]);

  readonly items     = this._items.asReadonly();
  readonly count     = computed(() => this._items().reduce((s, i) => s + i.quantity, 0));
  readonly subtotal  = computed(() => this._items().reduce((s, i) => s + i.game.price * i.quantity, 0));

  add(game: Game): void {
    const existing = this._items().find(i => i.game.id === game.id);
    if (existing) return;
    this._items.update(items => [...items, { game, quantity: 1 }]);
  }

  remove(gameId: string | number): void {
    this._items.update(items => items.filter(i => i.game.id !== gameId));
  }

  contains(gameId: string | number): boolean {
    return this._items().some(i => i.game.id === gameId);
  }

  clear(): void {
    this._items.set([]);
  }
}
