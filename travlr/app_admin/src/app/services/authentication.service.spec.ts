import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AuthenticationService } from './authentication.service';
import { mockToken } from '../data/mock-token';

// Checks the login state with mock tokens instead of the Express API
describe('AuthenticationService', () => {
  let service: AuthenticationService;
  let httpMock: HttpTestingController;
  const user = { name: 'Mock User', email: 'mock@travlr.test' };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthenticationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('is logged out when there is no token', () => {
    expect(service.getToken()).toBe('');
    expect(service.isLoggedIn()).toBe(false);
  });

  it('is logged in with a token that has not expired', () => {
    service.saveToken(mockToken());
    expect(service.isLoggedIn()).toBe(true);
    expect(service.getCurrentUser()).toEqual(user);
  });

  it('reads a token that uses the URL-safe characters', () => {
    const token = mockToken(3600, 'Mock??? User>>>');
    expect(token.split('.')[1]).toMatch(/[-_]/);
    service.saveToken(token);
    expect(service.getCurrentUser().name).toBe('Mock??? User>>>');
  });

  it('reads a name with accents', () => {
    service.saveToken(mockToken(3600, 'José Peña'));
    expect(service.getCurrentUser().name).toBe('José Peña');
  });

  it('is logged out when the token has expired', () => {
    service.saveToken(mockToken(-1));
    expect(service.isLoggedIn()).toBe(false);
  });

  it('is logged out when the stored text is not a token', () => {
    service.saveToken('not a token');
    expect(service.isLoggedIn()).toBe(false);
  });

  it('login saves the token and logout removes it', () => {
    service.login(user, 'MockPass1').subscribe();
    httpMock.expectOne('http://localhost:3000/api/login').flush({ token: mockToken() });
    expect(service.isLoggedIn()).toBe(true);
    service.logout();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('register saves the token', () => {
    service.register(user, 'MockPass1').subscribe();
    httpMock.expectOne('http://localhost:3000/api/register').flush({ token: mockToken() });
    expect(service.isLoggedIn()).toBe(true);
  });

  it('a failed login saves nothing', () => {
    let status = 0;
    service.login(user, 'WrongPass1').subscribe({ error: error => status = error.status });
    httpMock.expectOne('http://localhost:3000/api/login')
      .flush({ message: 'Incorrect password.' }, { status: 401, statusText: 'Unauthorized' });
    expect(status).toBe(401);
    expect(service.isLoggedIn()).toBe(false);
  });
});
