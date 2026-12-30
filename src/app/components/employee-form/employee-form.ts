
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css'
})
export class EmployeeForm implements OnInit {

  employeeForm!: FormGroup;

  employeeId: number | null = null;
  isEditMode = false;

  loading = false;
  submitting = false;
  errorMessage = '';
  employeeLoadFailed = false;

  departments = [
    'Engineering',
    'Human Resources',
    'Finance',
    'Marketing',
    'Sales'
  ];

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private toastService: ToastService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    // Create the form
    this.employeeForm = this.fb.group({

      name: ['', [
        Validators.required,
        Validators.minLength(2)
      ]],

      email: ['', [
        Validators.required,
        Validators.email
      ]],

      department: ['', Validators.required],

      designation: ['', Validators.required],

      status: ['Active', Validators.required]

    });

    // Check whether we are editing
    const id = this.route.snapshot.paramMap.get('id');

    if (id !== null) {

      this.employeeId = Number(id);
      this.isEditMode = true;

      this.loadEmployee();

    }

  }

  // Fetch existing employee details
  loadEmployee(): void {

    if (
      this.employeeId === null ||
      !Number.isSafeInteger(this.employeeId) ||
      this.employeeId <= 0
    ) {
      this.employeeLoadFailed = true;
      this.errorMessage = 'Invalid employee ID. Please select an employee to edit.';
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.employeeService
      .getEmployeeById(this.employeeId)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({

        next: (employee) => {
          if (employee?.id !== this.employeeId) {
            this.employeeLoadFailed = true;
            this.errorMessage = 'Employee details were not found.';
            return;
          }

          this.employeeForm.patchValue(employee);
          this.employeeLoadFailed = false;

        },

        error: () => {

          this.errorMessage =
            'Unable to load employee details. Please check your API server and try again.';
          this.employeeLoadFailed = true;

        }

      });

  }

  // Save employee
  onSubmit(): void {

    if (this.employeeForm.invalid) {

      this.employeeForm.markAllAsTouched();

      return;

    }

    this.submitting = true;
    this.errorMessage = '';

    const employee = this.employeeForm.value;

    if (this.isEditMode && this.employeeId !== null) {

      // Update employee
      this.employeeService
        .updateEmployee(this.employeeId, employee)
        .subscribe({

          next: () => {

            this.submitting = false;

            this.toastService.showSuccess(
              'Employee updated successfully!'
            );

            this.router.navigate(['/employees']);

          },

          error: () => {

            this.submitting = false;

            this.errorMessage =
              'Unable to update employee. Please try again.';

            this.toastService.showError(
              this.errorMessage
            );

          }

        });

    } else {

      // Add employee
      this.employeeService
        .addEmployee(employee)
        .subscribe({

          next: () => {

            this.submitting = false;

            this.toastService.showSuccess(
              'Employee added successfully!'
            );

            this.router.navigate(['/employees']);

          },

          error: () => {

            this.submitting = false;

            this.errorMessage =
              'Unable to add employee. Please try again.';

            this.toastService.showError(
              this.errorMessage
            );

          }

        });

    }

  }

  // Easy access to form controls in HTML
  get f() {
    return this.employeeForm.controls;
  }

}
