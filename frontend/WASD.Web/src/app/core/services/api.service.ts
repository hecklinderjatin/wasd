import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

/* ============================================================
   API RESPONSE WRAPPER
   ============================================================ */

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PagedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

/* ============================================================
   SERVICE
   ============================================================ */

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  /* --- GET --- */
  get<T>(path: string, params: Record<string, string | number | boolean> = {}): Observable<T> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      httpParams = httpParams.set(k, String(v));
    });
    return this.http
      .get<T>(`${this.base}/${path}`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  /* --- POST --- */
  post<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http
      .post<T>(`${this.base}/${path}`, body)
      .pipe(catchError(this.handleError));
  }

  /* --- PUT --- */
  put<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http
      .put<T>(`${this.base}/${path}`, body)
      .pipe(catchError(this.handleError));
  }

  /* --- PATCH --- */
  patch<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http
      .patch<T>(`${this.base}/${path}`, body)
      .pipe(catchError(this.handleError));
  }

  /* --- DELETE --- */
  delete<T>(path: string): Observable<T> {
    return this.http
      .delete<T>(`${this.base}/${path}`)
      .pipe(catchError(this.handleError));
  }

  /* --- ERROR HANDLER --- */
  private handleError(error: unknown): Observable<never> {
    if (error instanceof Error) {
      console.error('[ApiService]', error.message);
    }
    return throwError(() => error);
  }
}
