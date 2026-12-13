import { Inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { BROWSER_STORAGE } from '../storage';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';
import { TripDataService } from '../services/trip-data.service';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  // Setup our storage and service access
  constructor(
    @Inject(BROWSER_STORAGE) private storage: Storage,
    private tripDataService: TripDataService
  ) {}

  // Variable to handle Authentication Responses
  authResp: AuthResponse = new AuthResponse();

  // Get our token from our Storage provider.
  // NOTE: For this application we have decided that we will name
  // the key for our token 'travlr-token'
  public getToken(): string {
    // Make sure we return a string even if we don't have a token
    return this.storage.getItem('travlr-token') ?? '';
  }

  // Save our token to our Storage provider.
  public saveToken(token: string): void {
    this.storage.setItem('travlr-token', token);
  }

  // Logout of our application and remove the JWT from Storage
  public logout(): void {
    this.storage.removeItem('travlr-token');
  }

  // Boolean to determine if an administrator is logged in and the token
  // is still valid. Even if we have a token we will still have to
  // reauthenticate if the token has expired. The API checks the role
  // again on every call, this only decides what the pages show.
  public isLoggedIn(): boolean {
    const payload = this.getPayload();
    return payload !== null && payload.role === 'admin' && payload.exp > (Date.now() / 1000);
  }

  // Retrieve the current user. This function should only be called
  // after the calling method has checked to make sure that the user
  // isLoggedIn.
  public getCurrentUser(): User {
    const { email, name } = this.getPayload();
    return { email, name };
  }

  // Login method that leverages the login method in tripDataService.
  // The token is saved as soon as the API answers. The caller subscribes,
  // so the login page knows right away if the login worked or failed.
  public login(email: string, passwd: string): Observable<AuthResponse> {
    return this.tripDataService.login(email, passwd)
      .pipe(tap((value: AuthResponse) => this.handleAuthResponse(value)));
  }

  private handleAuthResponse(value: AuthResponse): void {
    this.authResp = value;
    this.saveToken(value.token);
  }

  // Decode the middle part of the JWT. Returns null when there is no token
  // or the stored text is not a token.
  private getPayload(): any {
    try {
      // JWTs use the URL-safe alphabet, atob() wants the standard one
      const part = this.getToken().split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      // Decode as UTF-8 so names with accents come out right
      const bytes = Uint8Array.from(atob(part), c => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return null;
    }
  }
}
