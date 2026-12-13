import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { TripDataService } from '../services/trip-data.service';
import { categories, codePattern, images, lengthPattern, pricePattern } from '../data/trip-options';
import { errorMessage } from '../utils/error-message';

@Component({
  selector: 'app-add-trip',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './add-trip.component.html',
  styleUrl: './add-trip.component.css'
})

export class AddTripComponent implements OnInit {
  public addForm!: FormGroup;
  submitted = false;
  formError: string = '';
  categories = categories;
  images = images;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private tripService: TripDataService
  ) { }

  ngOnInit() {
    this.addForm = this.formBuilder.group({
      _id: [],
      code: ['', [Validators.required, Validators.pattern(codePattern)]],
      name: ['', Validators.required],
      category: ['', Validators.required],
      location: ['', Validators.required],
      length: ['', [Validators.required, Validators.pattern(lengthPattern)]],
      start: ['', Validators.required],
      resort: ['', Validators.required],
      perPerson: ['', [Validators.required, Validators.pattern(pricePattern)]],
      image: ['', Validators.required],
      description: ['', Validators.required],
    })
  }

  public onSubmit() {
    this.submitted = true;
    this.formError = '';
    if(this.addForm.valid){
      this.tripService.addTrip(this.addForm.value)
      .subscribe( {
        next: (data: any) => {
          console.log(data);
          this.router.navigate(['']);
        },
        error: (error: any) => {
          console.log('Error: ' + error.message);
          this.formError = errorMessage(error);
        }});
    }
  }

  // get the form short name to access the form fields
  get f() { return this.addForm.controls; }
}
