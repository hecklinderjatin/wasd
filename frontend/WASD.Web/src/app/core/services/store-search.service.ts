import { Injectable, signal } from '@angular/core';

export type SortOption = 'default' | 'price-asc' | 'price-desc' | 'rating' | 'name-asc';
export type PriceRange = 'all' | 'free' | 'under15' | 'under30' | 'over30';

@Injectable({ providedIn: 'root' })
export class StoreSearchService {
  /** Live search query — typed in navbar, consumed by store page */
  readonly query    = signal<string>('');
  readonly sort     = signal<SortOption>('default');
  readonly price    = signal<PriceRange>('all');
  readonly minRating = signal<number>(0);

  clear(): void {
    this.query.set('');
    this.sort.set('default');
    this.price.set('all');
    this.minRating.set(0);
  }
}
