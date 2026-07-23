import {
  Component,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  QueryList,
  ViewChildren,
  ViewChild,
  inject,
  NgZone
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { gsap } from 'gsap';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { filter } from 'rxjs/operators';

export interface NavItem {
  label: string;
  href: string;
}

@Component({
  selector: 'app-pill-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './pill-nav.component.html',
  styleUrl: './pill-nav.component.css'
})
export class PillNavComponent implements AfterViewInit, OnDestroy {
  @ViewChildren('circle') circleElements!: QueryList<ElementRef<HTMLSpanElement>>;
  @ViewChild('logoImg') logoImgRef!: ElementRef<HTMLSpanElement>;
  @ViewChild('hamburger') hamburgerRef!: ElementRef<HTMLButtonElement>;
  @ViewChild('mobileMenu') mobileMenuRef!: ElementRef<HTMLDivElement>;

  public authService = inject(AuthService);
  public themeService = inject(ThemeService);
  private router = inject(Router);
  private ngZone = inject(NgZone);

  public activeHref = '/store';
  public isMobileMenuOpen = false;
  private tlRefs: (gsap.core.Timeline | undefined)[] = [];
  private activeTweenRefs: (gsap.core.Tween | undefined)[] = [];
  private logoTween: gsap.core.Tween | null = null;
  private resizeListener: (() => void) | null = null;
  private routerSub: any = null;

  ngAfterViewInit(): void {
    this.activeHref = this.router.url || '/store';
    this.routerSub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.activeHref = e.urlAfterRedirects || e.url;
      });

    this.ngZone.runOutsideAngular(() => {
      setTimeout(() => {
        this.layoutPills();
      }, 50);

      this.resizeListener = () => this.layoutPills();
      window.addEventListener('resize', this.resizeListener);
    });
  }

  ngOnDestroy(): void {
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
    }
    if (this.routerSub) {
      this.routerSub.unsubscribe();
    }
    this.tlRefs.forEach(tl => tl?.kill());
    this.activeTweenRefs.forEach(tw => tw?.kill());
    if (this.logoTween) this.logoTween.kill();
  }

  public getNavItems(): NavItem[] {
    const role = this.authService.currentRole();
    const baseItems: NavItem[] = [
      { label: 'STORE', href: '/store' }
    ];

    switch (role) {
      case 'User':
        return [
          ...baseItems,
          { label: 'MY LIBRARY', href: '/library' },
          { label: 'MY COMPLAINTS', href: '/support/my-tickets' }
        ];
      case 'Publisher':
        return [
          ...baseItems,
          { label: 'PUBLISHER STUDIO', href: '/publisher' }
        ];
      case 'Mod':
        return [
          ...baseItems,
          { label: 'MOD QUEUE', href: '/mod' }
        ];
      case 'CustomerCare':
        return [
          ...baseItems,
          { label: 'SUPPORT DESK', href: '/support' }
        ];
      case 'Admin':
        return [
          ...baseItems,
          { label: 'ADMIN CONTROL', href: '/admin' }
        ];
      default:
        return baseItems;
    }
  }

  private layoutPills(): void {
    if (!this.circleElements) return;

    this.circleElements.forEach((circleRef, index) => {
      const circle = circleRef.nativeElement;
      if (!circle || !circle.parentElement) return;

      const pill = circle.parentElement;
      const rect = pill.getBoundingClientRect();
      const { width: w, height: h } = rect;

      if (w === 0 || h === 0) return;

      const R = ((w * w) / 4 + h * h) / (2 * h);
      const D = Math.ceil(2 * R) + 2;
      const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
      const originY = D - delta;

      circle.style.width = `${D}px`;
      circle.style.height = `${D}px`;
      circle.style.bottom = `-${delta}px`;

      gsap.set(circle, {
        xPercent: -50,
        scale: 0,
        transformOrigin: `50% ${originY}px`
      });

      const label = pill.querySelector('.pill-label');
      const white = pill.querySelector('.pill-label-hover');

      if (label) gsap.set(label, { y: 0 });
      if (white) gsap.set(white, { y: h + 12, opacity: 0 });

      const existingTl = this.tlRefs[index];
      if (existingTl) {
        existingTl.kill();
      }

      const tl = gsap.timeline({ paused: true });
      tl.to(circle, { scale: 1.2, xPercent: -50, duration: 0.3, ease: 'power2.out', overwrite: 'auto' }, 0);

      if (label) {
        tl.to(label, { y: -(h + 8), duration: 0.3, ease: 'power2.out', overwrite: 'auto' }, 0);
      }

      if (white) {
        gsap.set(white, { y: Math.ceil(h + 12), opacity: 0 });
        tl.to(white, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' }, 0);
      }

      this.tlRefs[index] = tl;
    });
  }

  public handleEnter(i: number): void {
    const tl = this.tlRefs[i];
    if (!tl) return;
    const existingTween = this.activeTweenRefs[i];
    if (existingTween) existingTween.kill();
    this.activeTweenRefs[i] = tl.tweenTo(tl.duration(), {
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }

  public handleLeave(i: number): void {
    const tl = this.tlRefs[i];
    if (!tl) return;
    const existingTween = this.activeTweenRefs[i];
    if (existingTween) existingTween.kill();
    this.activeTweenRefs[i] = tl.tweenTo(0, {
      duration: 0.2,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }

  public handleLogoEnter(): void {
    if (!this.logoImgRef) return;
    const el = this.logoImgRef.nativeElement;
    if (this.logoTween) this.logoTween.kill();
    gsap.set(el, { rotate: 0 });
    this.logoTween = gsap.to(el, {
      rotate: 360,
      duration: 0.4,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }

  public toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    const hamburger = this.hamburgerRef?.nativeElement;
    const menu = this.mobileMenuRef?.nativeElement;

    if (hamburger) {
      const lines = hamburger.querySelectorAll('.hamburger-line');
      if (this.isMobileMenuOpen) {
        gsap.to(lines[0], { rotation: 45, y: 3, duration: 0.3, ease: 'power2.out' });
        gsap.to(lines[1], { rotation: -45, y: -3, duration: 0.3, ease: 'power2.out' });
      } else {
        gsap.to(lines[0], { rotation: 0, y: 0, duration: 0.3, ease: 'power2.out' });
        gsap.to(lines[1], { rotation: 0, y: 0, duration: 0.3, ease: 'power2.out' });
      }
    }

    if (menu) {
      if (this.isMobileMenuOpen) {
        gsap.set(menu, { visibility: 'visible' });
        gsap.fromTo(
          menu,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
        );
      } else {
        gsap.to(menu, {
          opacity: 0,
          y: 10,
          duration: 0.2,
          ease: 'power2.out',
          onComplete: () => {
            gsap.set(menu, { visibility: 'hidden' });
          }
        });
      }
    }
  }

  public closeMobileMenu(): void {
    if (this.isMobileMenuOpen) {
      this.toggleMobileMenu();
    }
  }

  public onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
