import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

// Keeps every admin page closed to anyone who is not logged in as an
// administrator. They are sent to the login page instead.
export const authGuard: CanActivateFn = () => {
  return inject(AuthenticationService).isLoggedIn() || inject(Router).createUrlTree(['/login']);
};
