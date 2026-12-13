import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { TripDataService } from './trip-data.service';
import { trips } from '../data/trips';

// Checks that each service method calls the right REST endpoint, using the mock trips
describe('TripDataService', () => {
  let service: TripDataService;
  let httpMock: HttpTestingController;
  const url = 'http://localhost:3000/api/trips';
  const mockTrip: any = trips[0];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TripDataService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getTrips sends GET /api/trips and returns the list', () => {
    let result: any[] = [];
    service.getTrips().subscribe(value => result = value);
    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(trips);
    expect(result.length).toBe(3);
  });

  it('getTrip sends GET /api/trips/:tripCode', () => {
    service.getTrip('GALR210214').subscribe();
    const req = httpMock.expectOne(url + '/GALR210214');
    expect(req.request.method).toBe('GET');
    req.flush([mockTrip]);
  });

  it('addTrip sends POST /api/trips with the form data', () => {
    service.addTrip(mockTrip).subscribe();
    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.code).toBe('GALR210214');
    req.flush(mockTrip);
  });

  it('updateTrip sends PUT /api/trips/:tripCode', () => {
    service.updateTrip(mockTrip).subscribe();
    const req = httpMock.expectOne(url + '/GALR210214');
    expect(req.request.method).toBe('PUT');
    req.flush(mockTrip);
  });

  it('deleteTrip sends DELETE /api/trips/:tripCode', () => {
    service.deleteTrip('GALR210214').subscribe();
    const req = httpMock.expectOne(url + '/GALR210214');
    expect(req.request.method).toBe('DELETE');
    req.flush(mockTrip);
  });

  it('login sends POST /api/login and returns the token', () => {
    let token = '';
    service.login({ name: 'Mock User', email: 'mock@travlr.test' }, 'MockPass1')
      .subscribe(value => token = value.token);
    const req = httpMock.expectOne('http://localhost:3000/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Mock User', email: 'mock@travlr.test', password: 'MockPass1' });
    req.flush({ token: 'a.b.c' });
    expect(token).toBe('a.b.c');
  });

  it('register sends POST /api/register', () => {
    service.register({ name: 'Mock User', email: 'mock@travlr.test' }, 'MockPass1').subscribe();
    const req = httpMock.expectOne('http://localhost:3000/api/register');
    expect(req.request.method).toBe('POST');
    req.flush({ token: 'a.b.c' });
  });
});
