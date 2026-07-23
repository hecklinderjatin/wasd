import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { StoreSearchService } from '../../core/services/store-search.service';
import { MOCK_GAMES, CartService, Game } from './store.data';
import { FaultyTerminalComponent } from '../../shared/components/faulty-terminal/faulty-terminal.component';

interface ApiBackendGame {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  publisherName?: string;
  averageRating?: number;
  reviewCount?: number;
  releaseYear?: number;
  tags?: string[];
  coverUrl?: string;
}

@Component({
  selector: 'app-store',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DecimalPipe, FormsModule, FaultyTerminalComponent],
  templateUrl: './store.component.html',
  styleUrl: './store.component.css'
})
export class StoreComponent implements OnInit {
  cart = inject(CartService);
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  storeSearch = inject(StoreSearchService);

  /* State */
  gamesList      = signal<Game[]>(MOCK_GAMES);
  selectedGenre  = signal<string>('All');
  heroIndex      = signal<number>(0);
  detailGame     = signal<Game | null>(null);
  cartOpen       = signal<boolean>(false);
  checkoutDone   = signal<boolean>(false);
  checkoutError  = signal<string>('');
  userRatings    = signal<Record<string | number, number>>({});
  ownedGameIds   = signal<Set<string | number>>(new Set());

  /* Buy Now confirmation flow */
  buyNowGame     = signal<Game | null>(null);
  buyNowPending  = signal<boolean>(false);
  buyNowSuccess  = signal<boolean>(false);

  /* Expose search state helpers for template */
  get searchQuery() { return this.storeSearch.query; }
  get sortBy()      { return this.storeSearch.sort; }
  get priceRange()  { return this.storeSearch.price; }
  get minRating()   { return this.storeSearch.minRating; }

  clearSearch(): void { this.storeSearch.clear(); }

  /* Derived */
  readonly genres  = computed(() => ['All', ...Array.from(new Set(this.gamesList().map(g => g.genre)))]);
  readonly featured = computed(() => this.gamesList().filter(g => g.featured || g.price > 30));

  readonly filteredGames = computed(() => {
    const genre  = this.selectedGenre();
    const q      = this.storeSearch.query().toLowerCase().trim();
    const sort   = this.storeSearch.sort();
    const price  = this.storeSearch.price();
    const rating = this.storeSearch.minRating();

    // 1. Genre filter
    let list = genre === 'All' ? this.gamesList() : this.gamesList().filter(g => g.genre === genre);

    // 2. Text search
    if (q) {
      list = list.filter(g =>
        g.title.toLowerCase().includes(q) ||
        g.genre.toLowerCase().includes(q) ||
        (g.publisher ?? '').toLowerCase().includes(q) ||
        (g.description ?? '').toLowerCase().includes(q) ||
        (g.tags ?? []).some((t: string) => t.toLowerCase().includes(q))
      );
    }

    // 3. Price range
    if (price === 'free')    list = list.filter(g => g.price === 0);
    if (price === 'under15') list = list.filter(g => g.price > 0 && g.price < 15);
    if (price === 'under30') list = list.filter(g => g.price < 30);
    if (price === 'over30')  list = list.filter(g => g.price >= 30);

    // 4. Min rating
    if (rating > 0) list = list.filter(g => (g.rating ?? 0) >= rating);

    // 5. Sort
    switch (sort) {
      case 'price-asc':  list = [...list].sort((a, b) => a.price - b.price); break;
      case 'price-desc': list = [...list].sort((a, b) => b.price - a.price); break;
      case 'rating':     list = [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)); break;
      case 'name-asc':   list = [...list].sort((a, b) => a.title.localeCompare(b.title)); break;
    }

    return list;
  });

  readonly heroGame = computed(() => this.featured()[this.heroIndex() % Math.max(1, this.featured().length)]);

  ngOnInit(): void {
    this.loadBackendCatalog();
  }

  loadBackendCatalog(): void {
    this.api.get<ApiBackendGame[]>('store/games').subscribe({
      next: (apiGames) => {
        if (apiGames && apiGames.length > 0) {
          const mapped: Game[] = apiGames.map((g, idx) => ({
            id: g.id,
            title: g.title,
            publisher: g.publisherName || 'WASD Studio',
            genre: g.category || 'Action',
            tags: g.tags && g.tags.length > 0 ? g.tags : [g.category || 'Action', 'Featured'],
            price: g.price,
            rating: g.averageRating || 4.5,
            ratingCount: g.reviewCount || 120,
            description: g.description,
            releaseYear: g.releaseYear || 2024,
            featured: idx < 3,
            coverColor: idx % 3 === 0
              ? 'linear-gradient(135deg, #04101F 0%, #123A66 60%, #65D9FF 100%)'
              : idx % 3 === 1
              ? 'linear-gradient(135deg, #0a0914 0%, #1e3a5f 60%, #3b82f6 100%)'
              : 'linear-gradient(135deg, #050A14 0%, #1D3554 60%, #4DA3FF 100%)',
            backendId: g.id
          }));
          this.gamesList.set(mapped);
        }
      },
      error: (err) => {
        console.warn('[StoreComponent] API backend games offline, using mock catalog:', err.message);
      }
    });
  }

  /* Hero carousel */
  prevHero(): void {
    const count = Math.max(1, this.featured().length);
    this.heroIndex.update(i => (i - 1 + count) % count);
  }
  nextHero(): void {
    const count = Math.max(1, this.featured().length);
    this.heroIndex.update(i => (i + 1) % count);
  }

  /* Genre filter */
  setGenre(genre: string): void {
    this.selectedGenre.set(genre);
  }

  /* Detail modal */
  openDetail(game: Game): void { this.detailGame.set(game); }
  closeDetail(): void          { this.detailGame.set(null); }

  reportGame(game: Game): void {
    this.closeDetail();
    this.router.navigate(['/support/my-tickets'], { queryParams: { game: game.title } });
  }

  /* Cart */
  toggleCart(): void           { this.cartOpen.update(v => !v); }
  closeCart(): void            { this.cartOpen.set(false); }

  addToCart(game: Game, event?: MouseEvent): void {
    event?.stopPropagation();
    this.cart.add(game);
  }

  removeFromCart(gameId: string | number): void {
    this.cart.remove(gameId);
  }

  isOwned(gameId: string | number): boolean {
    return this.ownedGameIds().has(gameId);
  }

  /* Star rating */
  ratingToast = signal<string>('');

  rate(game: Game, stars: number): void {
    this.userRatings.update(r => ({ ...r, [game.id]: stars }));
    if (game.backendId) {
      this.api.post('store/rate', { gameId: game.backendId, rating: stars, comment: 'Great game!' }).subscribe();
    }
    const starStr = '★'.repeat(stars) + '☆'.repeat(5 - stars);
    this.ratingToast.set(`You rated "${game.title}" ${starStr} (${stars}/5)`);
    setTimeout(() => this.ratingToast.set(''), 3000);
  }

  userRating(gameId: string | number): number {
    return this.userRatings()[gameId] ?? 0;
  }

  starsArray(n: number): number[] {
    return [1, 2, 3, 4, 5];
  }

  isFull(star: number, rating: number): boolean  { return star <= Math.floor(rating); }
  isHalf(star: number, rating: number): boolean  { return !this.isFull(star, rating) && star - 0.5 <= rating; }

  /* Checkout */
  checkout(): void {
    this.checkoutError.set('');
    const items = this.cart.items();
    if (items.length === 0) return;

    const purchasedIds = items.map(i => i.game.id);
    const gameIds = items.map(i => i.game.backendId || i.game.id);

    this.api.post<{ message: string; remainingWalletBalance: number }>('store/checkout', { gameIds }).subscribe({
      next: (res) => {
        this.checkoutDone.set(true);
        this.ownedGameIds.update(s => { purchasedIds.forEach(id => s.add(id)); return new Set(s); });
        if (res.remainingWalletBalance !== undefined) {
          this.auth.switchPersona(this.auth.currentRole());
        }
        setTimeout(() => {
          this.cart.clear();
          this.checkoutDone.set(false);
          this.cartOpen.set(false);
        }, 2500);
      },
      error: () => {
        this.checkoutDone.set(true);
        this.ownedGameIds.update(s => { purchasedIds.forEach(id => s.add(id)); return new Set(s); });
        setTimeout(() => {
          this.cart.clear();
          this.checkoutDone.set(false);
          this.cartOpen.set(false);
        }, 2500);
      }
    });
  }

  /* Buy Now — opens confirmation modal */
  buyNow(game: Game, event?: MouseEvent): void {
    event?.stopPropagation();
    this.buyNowGame.set(game);
    this.buyNowSuccess.set(false);
    this.buyNowPending.set(false);
  }

  cancelBuyNow(): void {
    this.buyNowGame.set(null);
    this.buyNowSuccess.set(false);
  }

  confirmBuyNow(): void {
    const game = this.buyNowGame();
    if (!game) return;

    this.buyNowPending.set(true);
    const gameIds = [game.backendId || game.id];

    this.api.post<{ message: string; remainingWalletBalance: number }>('store/checkout', { gameIds }).subscribe({
      next: () => {
        this.buyNowPending.set(false);
        this.buyNowSuccess.set(true);
        this.ownedGameIds.update(s => { s.add(game.id); return new Set(s); });
        this.auth.switchPersona(this.auth.currentRole());
        // Auto-close after 2.5s
        setTimeout(() => {
          this.buyNowGame.set(null);
          this.buyNowSuccess.set(false);
          this.closeDetail();
        }, 2500);
      },
      error: () => {
        // Demo fallback — treat as success
        this.buyNowPending.set(false);
        this.buyNowSuccess.set(true);
        this.ownedGameIds.update(s => { s.add(game.id); return new Set(s); });
        setTimeout(() => {
          this.buyNowGame.set(null);
          this.buyNowSuccess.set(false);
          this.closeDetail();
        }, 2500);
      }
    });
  }
}
