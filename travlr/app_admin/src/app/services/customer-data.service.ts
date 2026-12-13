import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class CustomerDataService {

  constructor(private http: HttpClient) {}

  url = 'http://localhost:3000/api/users';

  getCustomers() : Observable<User[]> {
    return this.http.get<User[]>(this.url);
  }

  updateCustomer(customer: User) : Observable<User> {
    return this.http.put<User>(this.url + '/' + customer._id, customer);
  }

  deleteCustomer(id: string) : Observable<User> {
    return this.http.delete<User>(this.url + '/' + id);
  }
}
