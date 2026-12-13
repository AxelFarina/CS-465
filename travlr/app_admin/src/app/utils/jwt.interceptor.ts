import { Injectable, Provider } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { HttpErrorResponse, HttpInterceptor, HTTP_INTERCEPTORS } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';
import { AuthenticationService } from '../services/authentication.service';

// Adds the JWT to every API call except login and register
@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  constructor(
    private authenticationService: AuthenticationService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // console.log('Interceptor::URL' + request.url);
    // The service sends full URLs, so look at how they end
    const isAuthAPI = request.url.endsWith('/login') || request.url.endsWith('/register');

    // A wrong password is handled by the login page itself
    if (isAuthAPI) {
      return next.handle(request);
    }

    if (this.authenticationService.isLoggedIn()) {
      const token = this.authenticationService.getToken();
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // The API refused the token, most likely because it expired while
        // a page was open, so ask the user to log in again
        if (error.status === 401) {
          this.authenticationService.logout();
          this.router.navigate(['/login'], { queryParams: { expired: true } });
        }
        return throwError(() => error);
      })
    );
  }
}

export const authInterceptProvider: Provider =
  { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true };
