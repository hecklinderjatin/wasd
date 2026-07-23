import { HttpInterceptorFn } from '@angular/common/http';

const TOKEN_KEY = 'wasd_token';

/* ============================================================
   AUTH INTERCEPTOR
   Attaches the JWT Bearer token from localStorage to every
   outgoing HTTP request. When the backend is live, tokens
   will be stored here on login.
   ============================================================ */

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (!token) {
    return next(req);
  }

  const authReq = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });

  return next(authReq);
};
