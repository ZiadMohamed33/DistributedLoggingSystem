import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthService } from 'src/app/services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(
    req: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    const token = this.authService.getAuthToken();
    if (!token) {
      return next.handle(req);
    }

    return next
      .handle(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }))
      .pipe(
        tap({
          error: (error: HttpErrorResponse) => {
            // The token expired or is no longer valid, so ask the user to sign in again.
            if (error.status === 401) {
              this.authService.signOut();
            }
          },
        })
      );
  }
}
