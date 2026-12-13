import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { ReservationsComponent } from './reservations.component';
import { ReservationDataService } from '../services/reservation-data.service';
import { trips } from '../data/trips';

// Shows mock reservations instead of calling the Express API
describe('ReservationsComponent', () => {
  let fixture: ComponentFixture<ReservationsComponent>;
  let el: HTMLElement;
  const reservation = {
    _id: 'r1', user: { _id: 'u1', name: 'Mock Customer', email: 'customer@travlr.test' },
    trip: trips[0], travelers: 2, perPerson: 799, total: 1598, bookedOn: '2026-12-13T12:00:00Z'
  };
  const mockService = { getReservations: vi.fn(), cancelReservation: vi.fn() };

  beforeEach(async () => {
    mockService.getReservations.mockReturnValue(of([reservation]));
    mockService.cancelReservation.mockReset().mockReturnValue(of(reservation));
    await TestBed.configureTestingModule({
      imports: [ReservationsComponent],
      providers: [{ provide: ReservationDataService, useValue: mockService }]
    }).compileComponents();
    fixture = TestBed.createComponent(ReservationsComponent);
    el = fixture.nativeElement;
  });

  it('shows the customer, trip, and total', () => {
    fixture.detectChanges();
    expect(el.textContent).toContain('Mock Customer');
    expect(el.textContent).toContain('Gale Reef');
    expect(el.textContent).toContain('$1,598.00');
  });

  it('cancels only after a confirm', () => {
    fixture.detectChanges();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    el.querySelector<HTMLButtonElement>('.btn-danger')!.click();
    expect(mockService.cancelReservation).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    el.querySelector<HTMLButtonElement>('.btn-danger')!.click();
    expect(mockService.cancelReservation).toHaveBeenCalledWith('r1');
  });

  it('says so when there are no reservations', () => {
    mockService.getReservations.mockReturnValue(of([]));
    fixture.detectChanges();
    expect(el.textContent).toContain('No customer has booked a trip yet');
  });
});
