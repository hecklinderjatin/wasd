import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, UserRole, DEMO_PERSONAS } from '../../../core/services/auth.service';

@Component({
  selector: 'app-persona-switcher',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="persona-bar">
      <div class="container-swiss persona-container">
        <span class="bar-title">
          <span class="badge-tag">NEO-TOKYO</span> SWITCH PERSONA:
        </span>
        <div class="persona-buttons">
          <button
            *ngFor="let p of personas"
            class="persona-btn"
            [class.active]="authService.currentRole() === p.role"
            (click)="selectRole(p.role)"
            [title]="p.roleTitle">
            <span class="role-code">{{ p.roleCode }}</span>
            <span class="role-name">{{ p.role }}</span>
          </button>
        </div>
        <div class="active-badge">
          ACTIVE: <strong>{{ authService.currentUser().displayName }}</strong> &bull; {{ authService.currentUser().email }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .persona-bar {
      height: 40px;
      background-color: #07060F;
      color: #F8FAFC;
      border-bottom: 1px solid #232046;
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      display: flex;
      align-items: center;
      z-index: 1000;
      position: relative;
    }

    .persona-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .bar-title {
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 8px;
      color: #94A3B8;
    }

    .badge-tag {
      background-color: #6366F1;
      color: #FFFFFF;
      padding: 2px 8px;
      font-size: 9px;
      font-weight: 900;
      letter-spacing: 0.12em;
      border-radius: 9999px;
    }

    .persona-buttons {
      display: flex;
      gap: 2px;
    }

    .persona-btn {
      height: 28px;
      padding: 0 12px;
      background: transparent;
      color: #64748B;
      border: none;
      font-family: inherit;
      font-size: 0.65rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 5px;
      transition: background-color 150ms ease, color 150ms ease;
      border-radius: 9999px;
    }

    .role-code {
      font-size: 9px;
      color: #A855F7;
      font-weight: 900;
    }

    .persona-btn:hover {
      color: #F8FAFC;
      background-color: rgba(99, 102, 241, 0.15);
    }

    .persona-btn.active {
      background-color: #6366F1;
      color: #FFFFFF;
    }

    .persona-btn.active .role-code {
      color: #F59E0B;
    }

    .active-badge {
      font-size: 0.65rem;
      color: #64748B;
    }

    @media (max-width: 900px) {
      .bar-title, .active-badge {
        display: none;
      }
      .persona-container {
        justify-content: center;
      }
    }
  `]
})
export class PersonaSwitcherComponent {
  public authService = inject(AuthService);

  public personas = [
    DEMO_PERSONAS.User,
    DEMO_PERSONAS.Publisher,
    DEMO_PERSONAS.Mod,
    DEMO_PERSONAS.CustomerCare,
    DEMO_PERSONAS.Admin
  ];

  public selectRole(role: UserRole): void {
    this.authService.quickSwitchPersona(role);
  }
}
