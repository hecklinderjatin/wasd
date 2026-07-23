import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, UserRole } from '../services/auth.service';

/* ============================================================
   ROLE GUARD
   Usage in routes:
     canActivate: [roleGuard(['Admin', 'Mod'])]
   ============================================================ */

export const roleGuard = (allowedRoles: UserRole[]): CanActivateFn => {
  return (_route, _state) => {
    const auth   = inject(AuthService);
    const router = inject(Router);

    if (allowedRoles.includes(auth.currentRole())) {
      return true;
    }

    // Redirect to store with a "not authorized" signal
    return router.createUrlTree(['/store'], {
      queryParams: { denied: '1' }
    });
  };
};
