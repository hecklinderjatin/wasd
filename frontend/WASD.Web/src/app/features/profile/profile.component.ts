import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, PRESET_AVATARS, UserProfile } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { ApiService } from '../../core/services/api.service';
import { FaultyTerminalComponent } from '../../shared/components/faulty-terminal/faulty-terminal.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, FaultyTerminalComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  protected auth = inject(AuthService);
  protected theme = inject(ThemeService);
  private api = inject(ApiService);
  private router = inject(Router);

  // Delete Account State
  showDeleteModal = signal<boolean>(false);
  deleteConfirmText = signal<string>('');
  isDeleting = signal<boolean>(false);

  activeTab = signal<'personal' | 'avatar' | 'security' | 'preferences' | 'roleTab'>('personal');
  presetAvatars = PRESET_AVATARS;

  // Form Models (Common)
  username = '';
  displayName = '';
  email = '';
  age: number | undefined = 24;
  gender = 'Prefer not to say';
  bio = '';
  favoriteGenre = 'Action';
  avatarUrl = '';
  customAvatarInput = '';

  // Role Models
  studioName = '';
  businessTaxId = '';
  shiftStatus: 'Online' | 'Away' | 'In Break' | 'Offline' = 'Online';
  queueSpecialty = '';

  // Security Form
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  twoFactorEnabled = true;

  // Preferences Form
  emailNotifications = true;
  publicProfile = true;

  // Toast / Feedback State
  saveMessage = signal<string>('');
  saveError = signal<string>('');
  passwordMessage = signal<string>('');
  passwordError = signal<string>('');

  // Recharge Wallet Modal State
  showRechargeModal = signal<boolean>(false);
  rechargeAmountInput = signal<number | null>(500);

  openRechargeModal(): void {
    this.showRechargeModal.set(true);
  }

  closeRechargeModal(): void {
    this.showRechargeModal.set(false);
  }

  /* -------- Delete Account (self-service) -------- */
  openDeleteModal(): void {
    this.deleteConfirmText.set('');
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.deleteConfirmText.set('');
  }

  /** True only when the user has typed the exact confirmation word */
  get canConfirmDelete(): boolean {
    return this.deleteConfirmText().trim().toUpperCase() === 'DELETE';
  }

  confirmDeleteAccount(): void {
    if (!this.canConfirmDelete || this.isDeleting()) return;
    this.isDeleting.set(true);

    const finish = () => {
      this.isDeleting.set(false);
      this.showDeleteModal.set(false);
      this.auth.logout();
      this.router.navigate(['/login']);
    };

    // Call backend; fall back to local logout if API is offline (demo-safe)
    this.api.delete('profile').subscribe({
      next: () => finish(),
      error: () => finish()
    });
  }

  quickRecharge(amount: number): void {
    this.auth.rechargeWallet(amount);
    this.saveMessage.set(`Successfully recharged ₹${amount.toLocaleString('en-IN')} to your wallet balance!`);
    this.closeRechargeModal();
    setTimeout(() => this.saveMessage.set(''), 4500);
  }

  submitCustomRecharge(): void {
    const val = Number(this.rechargeAmountInput());
    if (!val || val <= 0) return;
    this.quickRecharge(val);
  }

  ngOnInit(): void {
    const user = this.auth.currentUser();
    this.username = user.username || user.email.split('@')[0];
    this.displayName = user.displayName || 'Gamer';
    this.email = user.email;
    this.age = user.age ?? 24;
    this.gender = user.gender ?? 'Prefer not to say';
    this.bio = user.bio ?? '';
    this.favoriteGenre = user.favoriteGenre ?? 'Action';
    this.avatarUrl = user.avatarUrl || PRESET_AVATARS[0];
    this.twoFactorEnabled = user.twoFactorEnabled ?? true;
    this.emailNotifications = user.emailNotifications ?? true;
    this.publicProfile = user.publicProfile ?? true;

    // Role-specific initializers
    this.studioName = user.studioName || 'Studio Alpha Games LLC';
    this.businessTaxId = user.businessTaxId || 'US-884920-WASD';
    this.shiftStatus = user.shiftStatus || 'Online';
    this.queueSpecialty = user.queueSpecialty || 'Billing & Account Recovery';
  }

  selectTab(tab: 'personal' | 'avatar' | 'security' | 'preferences' | 'roleTab'): void {
    this.activeTab.set(tab);
    this.saveMessage.set('');
    this.saveError.set('');
    this.passwordMessage.set('');
    this.passwordError.set('');
  }

  saveRoleSettings(): void {
    const role = this.auth.currentRole();
    if (role === 'Publisher') {
      this.auth.updateProfile({
        studioName: this.studioName,
        businessTaxId: this.businessTaxId
      });
      this.showToast('Studio credentials updated successfully!');
    } else if (role === 'CustomerCare') {
      this.auth.updateProfile({
        shiftStatus: this.shiftStatus,
        queueSpecialty: this.queueSpecialty
      });
      this.showToast('Support desk shift settings updated!');
    } else {
      this.showToast('Role settings updated!');
    }
  }

  selectAvatar(url: string): void {
    this.avatarUrl = url;
    this.auth.updateProfile({ avatarUrl: url });
    this.showToast('Avatar updated successfully!');
  }

  applyCustomAvatar(): void {
    if (!this.customAvatarInput.trim()) return;
    this.avatarUrl = this.customAvatarInput.trim();
    this.auth.updateProfile({ avatarUrl: this.avatarUrl });
    this.customAvatarInput = '';
    this.showToast('Custom avatar applied!');
  }

  savePersonalProfile(): void {
    if (!this.username.trim()) {
      this.saveError.set('Username cannot be empty.');
      return;
    }
    if (this.age !== undefined && (this.age < 13 || this.age > 120)) {
      this.saveError.set('Please enter a valid age between 13 and 120.');
      return;
    }

    this.saveError.set('');
    this.auth.updateProfile({
      username: this.username.trim(),
      displayName: this.displayName.trim(),
      age: this.age,
      gender: this.gender,
      bio: this.bio.trim(),
      favoriteGenre: this.favoriteGenre
    });

    this.showToast('Profile settings saved successfully!');
  }

  onChangePassword(): void {
    this.passwordError.set('');
    this.passwordMessage.set('');

    if (!this.currentPassword) {
      this.passwordError.set('Current password is required.');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.passwordError.set('New password and confirm password do not match.');
      return;
    }

    this.auth.changePassword(this.currentPassword, this.newPassword).then(res => {
      if (res.success) {
        this.passwordMessage.set(res.message);
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
      } else {
        this.passwordError.set(res.message);
      }
    });
  }

  toggle2FA(): void {
    this.twoFactorEnabled = !this.twoFactorEnabled;
    this.auth.updateProfile({ twoFactorEnabled: this.twoFactorEnabled });
    this.showToast(`Two-Factor Authentication ${this.twoFactorEnabled ? 'Enabled' : 'Disabled'}`);
  }

  savePreferences(): void {
    this.auth.updateProfile({
      emailNotifications: this.emailNotifications,
      publicProfile: this.publicProfile
    });
    this.showToast('Platform preferences saved!');
  }

  private showToast(msg: string): void {
    this.saveMessage.set(msg);
    setTimeout(() => {
      this.saveMessage.set('');
    }, 3000);
  }
}
