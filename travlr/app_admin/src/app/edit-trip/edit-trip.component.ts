import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import { TripDataService } from '../services/trip-data.service';
import { categories, images, lengthPattern, pricePattern } from '../data/trip-options';
import { errorMessage } from '../utils/error-message';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-edit-trip',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './edit-trip.component.html',
  styleUrl: './edit-trip.component.css'
})

export class EditTripComponent implements OnInit {

  public editForm!: FormGroup;
  trip!: Trip;
  submitted = false;
  formError: string = '';
  categories = categories;
  images = images;
  message : string = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private tripDataService: TripDataService
  ) {}

  ngOnInit() : void{

    // Retrieve stashed trip ID
    let tripCode = localStorage.getItem("tripCode");
    if (!tripCode) {
      alert("Something wrong, couldn't find where I stashed tripCode!");
      this.router.navigate(['']);
      return;
    }

    console.log('EditTripComponent::ngOnInit');
    console.log('tripcode:' + tripCode);

    this.editForm = this.formBuilder.group({
      _id: [],
      code: [tripCode, Validators.required],
      name: ['', Validators.required],
      category: ['', Validators.required],
      location: ['', Validators.required],
      length: ['', [Validators.required, Validators.pattern(lengthPattern)]],
      start: ['', Validators.required],
      resort: ['', Validators.required],
      perPerson: ['', [Validators.required, Validators.pattern(pricePattern)]],
      image: ['', Validators.required],
      description: ['', Validators.required]
    })

    this.tripDataService.getTrip(tripCode)
      .subscribe({
        next: (value: any) => {
          this.trip = value;
          if(!value || value.length === 0)
          {
            this.message = 'No Trip Retrieved!';
            this.formError = this.message;
          }
          else{
            // The date picker wants yyyy-MM-dd, but the database sends a full
            // ISO date such as 2021-02-14T08:00:00.000Z, so keep the first 10 characters
            const record = { ...value[0] };
            if (record.start) {
              record.start = new Date(record.start).toISOString().substring(0, 10);
            }
            // Populate our record into the form
            this.editForm.patchValue(record);
            this.message = 'Trip: ' + tripCode + ' retrieved';
          }
          console.log(this.message);
        },
        error: (error: any) => {
          console.log('Error: ' + error.message);
          this.formError = errorMessage(error);
        }
      })
  }

  public onSubmit()
  {
    this.submitted = true;
    this.formError = '';

    if(this.editForm.valid)
    {
      this.tripDataService.updateTrip(this.editForm.value)
      .subscribe({
        next: (value: any) => {
          console.log(value);
          this.router.navigate(['']);
        },
        error: (error: any) => {
          console.log('Error: ' + error.message);
          this.formError = errorMessage(error);
        }
      })
    }
  }

  // get the form short name to access the form fields
  get f() { return this.editForm.controls; }
}
