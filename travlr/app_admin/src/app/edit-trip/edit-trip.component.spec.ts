import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { EditTripComponent } from './edit-trip.component';
import { TripDataService } from '../services/trip-data.service';
import { trips } from '../data/trips';

// Loads a mock trip into the edit form
describe('EditTripComponent', () => {
  let component: EditTripComponent;
  let fixture: ComponentFixture<EditTripComponent>;
  const mockService = { getTrip: () => of([trips[1]]), updateTrip: () => of(trips[1]) };

  beforeEach(async () => {
    localStorage.setItem('tripCode', 'DAWR210315');
    await TestBed.configureTestingModule({
      imports: [EditTripComponent],
      providers: [provideRouter([]), { provide: TripDataService, useValue: mockService }]
    }).compileComponents();

    fixture = TestBed.createComponent(EditTripComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('fills the form from the mock trip, with the date in yyyy-MM-dd form', () => {
    expect(component.editForm.value.name).toBe("Dawson's Reef");
    expect(component.editForm.value.start).toBe('2021-03-15');
    expect(component.message).toBe('Trip: DAWR210315 retrieved');
  });
});
