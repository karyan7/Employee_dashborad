import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-employee-form',
  standalone: false,
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.scss',
})
export class EmployeeFormComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly employeeService = inject(EmployeeService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly departments = ['Engineering', 'HR', 'Sales', 'Marketing', 'Finance', 'Operations'];
  readonly employeeForm: FormGroup = this.fb.group({
    firstName: this.fb.control('', { validators: [Validators.required] }),
    lastName: this.fb.control('', { validators: [Validators.required] }),
    email: this.fb.control('', { validators: [Validators.required, Validators.email] }),
    department: this.fb.control('', { validators: [Validators.required] }),
  });
  submitting = false;

  onSubmit(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const raw = this.employeeForm.getRawValue();
    this.submitting = true;

    this.employeeService
      .addEmployee({
        firstName: raw.firstName.trim(),
        lastName: raw.lastName.trim(),
        email: raw.email.trim(),
        department: raw.department,
      })
      .subscribe({
        next: () => {
          this.submitting = false;
          this.snackBar.open('Employee added successfully', 'Close', { duration: 3000 });
          this.employeeForm.reset();
          this.router.navigate(['/employees']);
        },
        error: () => {
          this.submitting = false;
          this.snackBar.open('Failed to add employee', 'Close', { duration: 4000 });
        },
      });
  }
}
