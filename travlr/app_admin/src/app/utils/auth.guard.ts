import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

// Keeps the add and edit forms closed to anyone who types the address
// without logging in. They are sent to the login page instead.
export const authGuard: CanActivateFn = () => {
  return inject(AuthenticationService).isLoggedIn() || inject(Router).createUrlTree(['/login']);
};
