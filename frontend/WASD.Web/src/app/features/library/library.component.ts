import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FaultyTerminalComponent } from '../../shared/components/faulty-terminal/faulty-terminal.component';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { MOCK_LIBRARY, OwnedGame, PlayStatus } from './library.data';
import { MOCK_PUBLISHED_GAMES, PublishedGame } from '../publisher/publisher.data';

const STATUS_ORDER: PlayStatus[] = ['Playing', 'Completed', 'On Hold', 'Not Started'];

interface ApiUserGame {
  gameId: string;
  hoursPlayed: number;
  lastPlayed?: string;
  isLiked: boolean;
  game?: {
    id: string;
    title: string;
    description: string;
    category: string;
    price: number;
    publisherName?: string;
    coverUrl?: string;
  };
}

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe, RouterLink, FaultyTerminalComponent],
  templateUrl: './library.component.html',
  styleUrl: './library.component.css'
})
export class LibraryComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);

  libraryList = signal<OwnedGame[]>(MOCK_LIBRARY);

  /* Publisher role: show uploaded/published titles instead of owned games */
  readonly isPublisher = computed(() => this.auth.currentRole() === 'Publisher');
  publishedGames = signal<PublishedGame[]>([...MOCK_PUBLISHED_GAMES]);

  readonly publishedApprovedCount = computed(() => this.publishedGames().filter(g => g.status === 'Approved').length);
  readonly publishedPendingCount  = computed(() => this.publishedGames().filter(g => g.status === 'Pending Review').length);

  activeStatus = signal<PlayStatus | 'All'>('All');
  activeView   = signal<'grid' | 'list'>('grid');

  readonly statusOptions: (PlayStatus | 'All')[] = ['All', ...STATUS_ORDER];

  /* Computed Stats */
  readonly totalHours     = computed(() => this.libraryList().reduce((s, g) => s + g.hoursPlayed, 0));
  readonly totalGames     = computed(() => this.libraryList().length);
  readonly likedGames     = computed(() => this.libraryList().filter(g => g.liked));
  readonly completedCount = computed(() => this.libraryList().filter(g => g.status === 'Completed').length);

  /* Last played (sorted by date descending, top 3) */
  readonly recentGames = computed(() =>
    [...this.libraryList()]
      .filter(g => g.lastPlayed !== null)
      .sort((a, b) => (b.lastPlayed!.getTime()) - (a.lastPlayed!.getTime()))
      .slice(0, 3)
  );

  /* Filtered library */
  readonly filteredLibrary = computed(() => {
    const status = this.activeStatus();
    return status === 'All'
      ? this.libraryList()
      : this.libraryList().filter(g => g.status === status);
  });

  ngOnInit(): void {
    this.loadBackendLibrary();
  }

  loadBackendLibrary(): void {
    this.api.get<ApiUserGame[]>('profile/library').subscribe({
      next: (userGames) => {
        if (userGames && userGames.length > 0) {
          const mapped: OwnedGame[] = userGames.map((ug, idx) => ({
            game: {
              id: ug.gameId,
              title: ug.game?.title || 'WASD Game',
              publisher: ug.game?.publisherName || 'WASD Studio',
              genre: ug.game?.category || 'Action',
              tags: [ug.game?.category || 'Action', 'Owned'],
              price: ug.game?.price || 19.99,
              rating: 4.5,
              ratingCount: 100,
              description: ug.game?.description || 'Owned game in library',
              releaseYear: 2024,
              featured: false,
              coverColor: idx % 3 === 0
                ? 'linear-gradient(135deg, #04101F 0%, #123A66 60%, #65D9FF 100%)'
                : idx % 3 === 1
                ? 'linear-gradient(135deg, #0a0914 0%, #1e3a5f 60%, #3b82f6 100%)'
                : 'linear-gradient(135deg, #050A14 0%, #1D3554 60%, #4DA3FF 100%)',
              backendId: ug.gameId
            },
            hoursPlayed: ug.hoursPlayed,
            maxHours: 100,
            status: ug.hoursPlayed > 50 ? 'Completed' : ug.hoursPlayed > 0 ? 'Playing' : 'Not Started',
            liked: ug.isLiked,
            lastPlayed: ug.lastPlayed ? new Date(ug.lastPlayed) : null,
            achievements: Math.min(40, Math.floor(ug.hoursPlayed / 2)),
            totalAchievements: 40
          }));
          this.libraryList.set(mapped);
        }
      },
      error: (err) => {
        console.warn('[LibraryComponent] Backend API library offline, using demo library:', err.message);
      }
    });
  }

  /* Helpers */
  progressPct(owned: OwnedGame): number {
    return Math.min(100, Math.round((owned.hoursPlayed / owned.maxHours) * 100));
  }

  achievementPct(owned: OwnedGame): number {
    return Math.round((owned.achievements / owned.totalAchievements) * 100);
  }

  statusClass(status: PlayStatus): string {
    const map: Record<PlayStatus, string> = {
      'Playing':     'badge-playing',
      'Completed':   'badge-completed',
      'On Hold':     'badge-onhold',
      'Not Started': 'badge-notstarted'
    };
    return map[status];
  }

  pubStatusClass(status: PublishedGame['status']): string {
    const map: Record<PublishedGame['status'], string> = {
      'Approved':       'badge-completed',
      'Pending Review': 'badge-onhold',
      'Rejected':       'badge-rejected',
      'Draft':          'badge-notstarted'
    };
    return map[status];
  }

  toggleLike(owned: OwnedGame): void {
    owned.liked = !owned.liked;
    if (owned.game.backendId) {
      this.api.post(`profile/like/${owned.game.backendId}`).subscribe();
    }
  }

  setStatus(status: PlayStatus | 'All'): void {
    this.activeStatus.set(status);
  }

  setView(view: 'grid' | 'list'): void {
    this.activeView.set(view);
  }

  formatDate(d: Date | null): string {
    if (!d) return 'Never';
    const diff = Math.floor((Date.now() - d.getTime()) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7)  return `${diff} days ago`;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
