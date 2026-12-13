import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { throwError } from 'rxjs';
import { vi } from 'vitest';

import { AddTripComponent } from './add-trip.component';
import { TripDataService } from '../services/trip-data.service';

const mockForm = {
  code: 'TEST270101', name: 'Test Reef', category: 'Diving', location: 'Test Island',
  length: '2 nights / 3 days', start: '2027-01-01', resort: 'Test Resort',
  perPerson: '100.00', image: 'reef1.jpg', description: '<p>Test</p>'
};

describe('AddTripComponent', () => {
  let component: AddTripComponent;
  let fixture: ComponentFixture<AddTripComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddTripComponent],
      providers: [provideRouter([]), provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(AddTripComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('starts with an invalid form until every field is filled', () => {
    expect(component.addForm.valid).toBe(false);
    component.addForm.patchValue(mockForm);
    expect(component.addForm.valid).toBe(true);
  });

  it('rejects a code, price, or length in the wrong form', () => {
    component.addForm.patchValue({ ...mockForm, code: 'TEST/1#' });
    expect(component.addForm.valid).toBe(false);
    component.addForm.patchValue({ ...mockForm, perPerson: 'free' });
    expect(component.addForm.valid).toBe(false);
    component.addForm.patchValue({ ...mockForm, length: 'a week' });
    expect(component.addForm.valid).toBe(false);
  });

  it('shows the message from the API when the code is taken', () => {
    vi.spyOn(TestBed.inject(TripDataService), 'addTrip').mockReturnValue(
      throwError(() => ({ status: 409, error: { message: 'Trip code TEST270101 is already in use' } })));
    component.addForm.patchValue(mockForm);
    component.onSubmit();
    expect(component.formError).toBe('Trip code TEST270101 is already in use');
  });
});
