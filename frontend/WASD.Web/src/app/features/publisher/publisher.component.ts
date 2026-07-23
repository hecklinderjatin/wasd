import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { FaultyTerminalComponent } from '../../shared/components/faulty-terminal/faulty-terminal.component';
import {
  PublishedGame, GameStatus,
  MOCK_PUBLISHED_GAMES, GENRES, PEGI_RATINGS,
  PLATFORM_FEE_PCT, PUBLISHER_PCT
} from './publisher.data';

interface GameForm {
  title: string;
  genre: string;
  description: string;
  price: number | null;
  pegiRating: number;
  tags: string;
}

interface ApiBackendPublisherGame {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  status: string | number;
  createdAt: string;
  totalSalesCount?: number;
  ageRating?: string;
}

interface ApiPublisherAnalytics {
  totalGrossSales: number;
  platformFeeDeducted: number;
  netEarnings: number;
  totalUnitsSold: number;
  totalPublishedGames: number;
  isPublisherFeePaid: boolean;
}

@Component({
  selector: 'app-publisher',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DecimalPipe, DatePipe, FormsModule, FaultyTerminalComponent],
  templateUrl: './publisher.component.html',
  styleUrl: './publisher.component.css'
})
export class PublisherComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);

  games = signal<PublishedGame[]>([...MOCK_PUBLISHED_GAMES]);
  activeTab = signal<'games' | 'submit' | 'revenue'>('games');
  submitSuccess = signal(false);

  /* ----- Approval pipeline sections (communicated with Mod queue) ----- */

  /** NEW APPROVAL — freshly submitted titles awaiting a mod decision */
  get newApprovalGames() {
    return this.games().filter(g => g.status === 'Pending Review');
  }

  /** CURRENT APPROVAL — the latest mod decisions on this publisher's titles (live pipeline) */
  get currentApprovalGames() {
    return [...this.games()]
      .filter(g => g.status === 'Approved' || g.status === 'Rejected')
      .sort((a, b) => b.submittedDate.getTime() - a.submittedDate.getTime())
      .slice(0, 4);
  }

  /** PUBLISHING HISTORY — full track record of every title ever submitted */
  get publishingHistory() {
    return [...this.games()].sort((a, b) => b.submittedDate.getTime() - a.submittedDate.getTime());
  }

  /** Mod-facing message shown per title, framing the publisher<->mod handshake */
  modNote(game: PublishedGame): string {
    switch (game.status) {
      case 'Pending Review': return 'AWAITING MOD REVIEW';
      case 'Approved':       return 'MOD DECISION: APPROVED / LIVE ON STORE';
      case 'Rejected':       return 'MOD DECISION: REJECTED / RETURNED TO PUBLISHER';
      default:               return 'DRAFT / NOT SUBMITTED';
    }
  }

  readonly genres     = GENRES;
  readonly pegiRatings = PEGI_RATINGS;
  readonly platformFee = PLATFORM_FEE_PCT;
  readonly publisherPct = PUBLISHER_PCT;

  form: GameForm = {
    title: '',
    genre: 'Action',
    description: '',
    price: null,
    pegiRating: 12,
    tags: ''
  };

  formError = '';

  ngOnInit(): void {
    this.loadMyGames();
    this.loadAnalytics();
  }

  loadMyGames(): void {
    this.api.get<ApiBackendPublisherGame[]>('publisher/my-games').subscribe({
      next: (myGames) => {
        if (myGames && myGames.length > 0) {
          const mapped: PublishedGame[] = myGames.map((g, idx) => ({
            id: idx + 100,
            title: g.title,
            genre: g.category || 'Action',
            price: g.price,
            status: (g.status === 1 || g.status === 'Approved' ? 'Approved' : g.status === 2 || g.status === 'Rejected' ? 'Rejected' : 'Pending Review') as GameStatus,
            submittedDate: new Date(g.createdAt),
            unitsSold: g.totalSalesCount || 0,
            coverColor: 'linear-gradient(135deg, #04101F 0%, #123A66 60%, #65D9FF 100%)',
            pegiRating: 16,
            description: g.description
          }));
          this.games.set(mapped);
        }
      },
      error: (err) => {
        console.warn('[PublisherComponent] Backend API offline, using mock published games:', err.message);
      }
    });
  }

  loadAnalytics(): void {
    this.api.get<ApiPublisherAnalytics>('publisher/analytics').subscribe({
      error: () => {}
    });
  }

  /* ------- Stats ------- */
  get approvedGames() { return this.games().filter(g => g.status === 'Approved'); }
  get totalUnitsSold() { return this.approvedGames.reduce((s, g) => s + g.unitsSold, 0); }
  get totalGross()     { return this.approvedGames.reduce((s, g) => s + g.unitsSold * g.price, 0); }
  get totalFee()       { return this.totalGross * PLATFORM_FEE_PCT; }
  get totalNet()       { return this.totalGross * PUBLISHER_PCT; }

  gross(game: PublishedGame): number { return game.unitsSold * game.price; }
  fee(game: PublishedGame): number   { return this.gross(game) * PLATFORM_FEE_PCT; }
  net(game: PublishedGame): number   { return this.gross(game) * PUBLISHER_PCT; }

  /* ------- Status helpers ------- */
  statusClass(status: GameStatus): string {
    const map: Record<GameStatus, string> = {
      'Approved':       'badge-success',
      'Pending Review': 'badge-warning',
      'Rejected':       'badge-danger',
      'Draft':          'badge-muted'
    };
    return map[status];
  }

  /* ------- Submit form ------- */
  submitGame(): void {
    this.formError = '';

    if (!this.form.title.trim())       { this.formError = 'Title is required.'; return; }
    if (!this.form.description.trim()) { this.formError = 'Description is required.'; return; }
    if (!this.form.price || this.form.price <= 0) { this.formError = 'Price must be greater than 0.'; return; }

    const newGame: PublishedGame = {
      id: Date.now(),
      title: this.form.title.trim(),
      genre: this.form.genre,
      description: this.form.description.trim(),
      price: this.form.price,
      pegiRating: this.form.pegiRating,
      status: 'Pending Review',
      submittedDate: new Date(),
      unitsSold: 0,
      coverColor: 'linear-gradient(135deg, #04101F 0%, #123A66 60%, #65D9FF 100%)'
    };

    // Send HTTP POST to backend API
    this.api.post('publisher/games', {
      title: newGame.title,
      description: newGame.description,
      category: newGame.genre,
      price: newGame.price
    }).subscribe({
      next: () => {
        this.games.update(list => [newGame, ...list]);
        this.submitSuccess.set(true);
        this.form = { title: '', genre: 'Action', description: '', price: null, pegiRating: 12, tags: '' };
        setTimeout(() => {
          this.submitSuccess.set(false);
          this.activeTab.set('games');
        }, 2000);
      },
      error: (err) => {
        // Fallback demo submission
        this.games.update(list => [newGame, ...list]);
        this.submitSuccess.set(true);
        this.form = { title: '', genre: 'Action', description: '', price: null, pegiRating: 12, tags: '' };
        setTimeout(() => {
          this.submitSuccess.set(false);
          this.activeTab.set('games');
        }, 2000);
      }
    });
  }

  setTab(tab: 'games' | 'submit' | 'revenue'): void {
    this.activeTab.set(tab);
    this.formError = '';
    this.submitSuccess.set(false);
  }
}
