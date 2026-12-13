import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerDataService } from '../services/customer-data.service';
import { User } from '../models/user';
import { errorMessage } from '../utils/error-message';

// Lists the customers, and lets an administrator edit or delete one
@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.css'
})
export class CustomersComponent implements OnInit {

  customers: User[] = [];
  loaded = false;
  formError: string = '';

  // A copy of the customer being edited, so Cancel leaves the list alone
  editing: User | null = null;

  constructor(private customerDataService: CustomerDataService) {}

  ngOnInit(): void {
    this.getStuff();
  }

  private getStuff(): void {
    this.customerDataService.getCustomers()
      .subscribe({
        next: (value: User[]) => {
          this.customers = value;
          this.loaded = true;
        },
        error: (error: any) => this.formError = errorMessage(error)
      });
  }

  public editCustomer(customer: User): void {
    this.formError = '';
    this.editing = { ...customer };
  }

  public saveCustomer(): void {
    this.formError = '';
    this.customerDataService.updateCustomer(this.editing!)
      .subscribe({
        next: () => {
          this.editing = null;
          this.getStuff();
        },
        error: (error: any) => this.formError = errorMessage(error)
      });
  }

  public deleteCustomer(customer: User): void {
    if (!confirm('Delete ' + customer.name + ' and all of their reservations?')) {
      return;
    }
    this.formError = '';
    this.customerDataService.deleteCustomer(customer._id!)
      .subscribe({
        next: () => this.getStuff(),
        error: (error: any) => this.formError = errorMessage(error)
      });
  }
}
