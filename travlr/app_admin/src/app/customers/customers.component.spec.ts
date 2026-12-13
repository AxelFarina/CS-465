import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { CustomersComponent } from './customers.component';
import { CustomerDataService } from '../services/customer-data.service';

// Shows mock customers instead of calling the Express API
describe('CustomersComponent', () => {
  let fixture: ComponentFixture<CustomersComponent>;
  let component: CustomersComponent;
  let el: HTMLElement;
  const customer = { _id: 'u1', name: 'Mock Customer', email: 'customer@travlr.test' };
  const mockService = { getCustomers: vi.fn(), updateCustomer: vi.fn(), deleteCustomer: vi.fn() };

  beforeEach(async () => {
    mockService.getCustomers.mockReturnValue(of([customer]));
    mockService.updateCustomer.mockReset().mockReturnValue(of(customer));
    mockService.deleteCustomer.mockReset().mockReturnValue(of(customer));
    await TestBed.configureTestingModule({
      imports: [CustomersComponent],
      providers: [{ provide: CustomerDataService, useValue: mockService }]
    }).compileComponents();
    fixture = TestBed.createComponent(CustomersComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('lists the customers', () => {
    expect(el.textContent).toContain('Mock Customer');
    expect(el.textContent).toContain('customer@travlr.test');
  });

  it('saves an edited copy and closes the form', () => {
    component.editCustomer(customer);
    component.editing!.name = 'New Name';
    expect(customer.name).toBe('Mock Customer');
    component.saveCustomer();
    expect(mockService.updateCustomer).toHaveBeenCalledWith({ ...customer, name: 'New Name' });
    expect(component.editing).toBeNull();
  });

  it('keeps the form open and shows the message when the email is taken', () => {
    mockService.updateCustomer.mockReturnValue(
      throwError(() => ({ status: 409, error: { message: 'That email address is already registered' } })));
    component.editCustomer(customer);
    component.saveCustomer();
    expect(component.formError).toBe('That email address is already registered');
    expect(component.editing).not.toBeNull();
  });

  it('deletes only after a confirm', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.deleteCustomer(customer);
    expect(mockService.deleteCustomer).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    component.deleteCustomer(customer);
    expect(mockService.deleteCustomer).toHaveBeenCalledWith('u1');
  });
});
