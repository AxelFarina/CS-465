import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { AddTripComponent } from './add-trip.component';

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
    component.addForm.patchValue({
      code: 'TEST270101', name: 'Test Reef', length: '2 nights / 3 days',
      start: '2027-01-01', resort: 'Test Resort', perPerson: '100.00',
      image: 'reef1.jpg', description: '<p>Test</p>'
    });
    expect(component.addForm.valid).toBe(true);
  });
});
