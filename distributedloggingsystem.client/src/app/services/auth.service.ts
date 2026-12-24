import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';

const TOKEN_KEY = 'authToken';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly signedIn = new BehaviorSubject(this.getAuthToken() !== null);

  readonly signedIn$ = this.signedIn.asObservable();

  constructor(private http: HttpClient) {}

  signIn(username: string, password: string): Observable<void> {
    return this.http
      .post<{ token: string }>('/auth/token', { username, password })
      .pipe(
        tap(({ token }) => {
          sessionStorage.setItem(TOKEN_KEY, token);
          this.signedIn.next(true);
        }),
        map(() => undefined)
      );
  }

  signOut(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    this.signedIn.next(false);
  }

  getAuthToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }
}
