import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/* ============================================================
   AUTH GUARD
   Checks that a user is "logged in" (i.e. has a non-null
   current user). In demo mode every persona is always logged
   in, so this always passes. When real JWT auth is added,
   check for a valid token here instead.
   ============================================================ */

export const authGuard: CanActivateFn = (_route, _state) => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }

  return router.createUrlTree(['/store']);
};
