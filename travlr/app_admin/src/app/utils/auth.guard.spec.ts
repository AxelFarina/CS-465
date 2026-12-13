import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../app.routes';
import { mockToken } from '../data/mock-token';

// Uses the real route table to check that the admin pages are closed until login
describe('authGuard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient()]
    });
  });

  afterEach(() => localStorage.clear());

  it('sends a logged out user to the login page', async () => {
    const harness = await RouterTestingHarness.create();
    for (const path of ['/', '/add-trip', '/edit-trip', '/reservations', '/customers']) {
      await harness.navigateByUrl(path);
      expect(TestBed.inject(Router).url).toBe('/login');
    }
  });

  it('sends a customer to the login page', async () => {
    localStorage.setItem('travlr-token', mockToken(3600, 'Mock Customer', 'customer'));
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/customers');
    expect(TestBed.inject(Router).url).toBe('/login');
  });

  it('opens the add form for a logged in administrator', async () => {
    localStorage.setItem('travlr-token', mockToken());
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/add-trip');
    expect(TestBed.inject(Router).url).toBe('/add-trip');
  });
});
