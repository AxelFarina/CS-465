import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { appConfig } from '../app.config';
import { mockToken } from '../data/mock-token';

// Uses the real app config, so these fail if the interceptor is not wired in
describe('JwtInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  const api = 'http://localhost:3000/api';

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('adds the token to an API call when logged in', () => {
    const token = mockToken();
    localStorage.setItem('travlr-token', token);
    http.put(api + '/trips/GALR210214', {}).subscribe();
    const req = httpMock.expectOne(api + '/trips/GALR210214');
    expect(req.request.headers.get('Authorization')).toBe('Bearer ' + token);
    req.flush({});
  });

  it('adds nothing when logged out', () => {
    http.put(api + '/trips/GALR210214', {}).subscribe();
    const req = httpMock.expectOne(api + '/trips/GALR210214');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('logs out and opens the login page when the API refuses the token', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    localStorage.setItem('travlr-token', mockToken());
    let status = 0;
    http.put(api + '/trips/GALR210214', {}).subscribe({ error: error => status = error.status });
    httpMock.expectOne(api + '/trips/GALR210214')
      .flush({ message: 'Token Validation Error!' }, { status: 401, statusText: 'Unauthorized' });
    expect(status).toBe(401);
    expect(localStorage.getItem('travlr-token')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { expired: true } });
  });

  it('adds nothing to login and register', () => {
    localStorage.setItem('travlr-token', mockToken());
    for (const endpoint of ['/login', '/register']) {
      http.post(api + endpoint, {}).subscribe();
      const req = httpMock.expectOne(api + endpoint);
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    }
  });
});
