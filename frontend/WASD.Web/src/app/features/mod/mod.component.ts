import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { PendingReviewItem, ModReviewStatus, MOCK_MOD_REVIEWS, PEGI_OPTIONS } from './mod.data';
import { FaultyTerminalComponent } from '../../shared/components/faulty-terminal/faulty-terminal.component';

@Component({
  selector: 'app-mod',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, FormsModule, FaultyTerminalComponent],
  templateUrl: './mod.component.html',
  styleUrl: './mod.component.css'
})
export class ModComponent {
  auth = inject(AuthService);

  reviews = signal<PendingReviewItem[]>([...MOCK_MOD_REVIEWS]);
  activeFilter = signal<'All' | ModReviewStatus>('Pending');
  selectedReview = signal<PendingReviewItem | null>(null);

  readonly pegiOptions = PEGI_OPTIONS;

  // Selected item modal review edits
  selectedPegi = signal<number>(12);
  reviewNotes = signal<string>('');

  /* Computed counts */
  readonly pendingCount  = computed(() => this.reviews().filter(r => r.status === 'Pending').length);
  readonly approvedCount = computed(() => this.reviews().filter(r => r.status === 'Approved').length);
  readonly rejectedCount = computed(() => this.reviews().filter(r => r.status === 'Rejected').length);

  readonly filteredReviews = computed(() => {
    const filter = this.activeFilter();
    return filter === 'All' ? this.reviews() : this.reviews().filter(r => r.status === filter);
  });

  setFilter(filter: 'All' | ModReviewStatus): void {
    this.activeFilter.set(filter);
  }

  openReviewModal(item: PendingReviewItem): void {
    this.selectedReview.set(item);
    this.selectedPegi.set(item.pegiRating);
    this.reviewNotes.set(item.notes ?? '');
  }

  closeModal(): void {
    this.selectedReview.set(null);
  }

  approve(item: PendingReviewItem): void {
    this.updateStatus(item.id, 'Approved', this.selectedPegi(), this.reviewNotes() || 'Approved by moderator.');
    this.closeModal();
  }

  reject(item: PendingReviewItem): void {
    this.updateStatus(item.id, 'Rejected', this.selectedPegi(), this.reviewNotes() || 'Rejected during content safety audit.');
    this.closeModal();
  }

  private updateStatus(id: number, status: ModReviewStatus, pegi: number, notes: string): void {
    this.reviews.update(list =>
      list.map(r => r.id === id ? { ...r, status, pegiRating: pegi, notes } : r)
    );
  }

  statusBadgeClass(status: ModReviewStatus): string {
    switch (status) {
      case 'Approved': return 'badge-success';
      case 'Rejected': return 'badge-danger';
      case 'Pending':  return 'badge-warning';
    }
  }
}
