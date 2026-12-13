import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ReservationDataService } from './reservation-data.service';
import { CustomerDataService } from './customer-data.service';

// Checks that the reservation and customer services call the right REST endpoints
describe('Reservation and customer services', () => {
  let httpMock: HttpTestingController;
  const api = 'http://localhost:3000/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('lists and cancels reservations', () => {
    const service = TestBed.inject(ReservationDataService);
    service.getReservations().subscribe();
    expect(httpMock.expectOne(api + '/reservations').request.method).toBe('GET');
    service.cancelReservation('r1').subscribe();
    expect(httpMock.expectOne(api + '/reservations/r1').request.method).toBe('DELETE');
  });

  it('lists, updates, and deletes customers', () => {
    const service = TestBed.inject(CustomerDataService);
    service.getCustomers().subscribe();
    expect(httpMock.expectOne(api + '/users').request.method).toBe('GET');
    service.updateCustomer({ _id: 'u1', name: 'New Name', email: 'new@travlr.test' }).subscribe();
    const req = httpMock.expectOne(api + '/users/u1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.name).toBe('New Name');
    service.deleteCustomer('u1').subscribe();
    expect(httpMock.expectOne(api + '/users/u1').request.method).toBe('DELETE');
  });
});
