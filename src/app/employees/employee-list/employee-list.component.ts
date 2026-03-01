import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { startWith } from 'rxjs';
import { Employee } from '../../models/employee';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-employee-list',
  standalone: false,
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss',
})
export class EmployeeListComponent implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly dataSource = new MatTableDataSource<Employee>([]);
  readonly displayedColumns: Array<'name' | 'email' | 'department' | 'actions'> = [
    'name',
    'email',
    'department',
    'actions',
  ];
  readonly departments = ['Engineering', 'HR', 'Sales', 'Marketing', 'Finance', 'Operations'];
  readonly departmentFilter = new FormControl<string>('', { nonNullable: true });
  loading = false;

  ngOnInit(): void {
    this.dataSource.filterPredicate = (employee, filter) => {
      const dept = filter.trim().toLowerCase();
      if (!dept) return true;
      return employee.department.toLowerCase() === dept;
    };

    this.departmentFilter.valueChanges
      .pipe(startWith(this.departmentFilter.value), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.dataSource.filter = value.trim().toLowerCase();
      });

    this.loadEmployees();
  }

  fullName(employee: Employee): string {
    return `${employee.firstName} ${employee.lastName}`.trim();
  }

  clearDepartmentFilter(): void {
    this.departmentFilter.setValue('');
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService
      .getEmployees()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (employees) => {
          this.dataSource.data = employees;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.snackBar.open('Failed to load employees', 'Close', { duration: 4000 });
        },
      });
  }

  deleteEmployee(employee: Employee): void {
    this.employeeService
      .deleteEmployee(employee.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.dataSource.data = this.dataSource.data.filter((e) => e.id !== employee.id);
          this.snackBar.open('Employee deleted', 'Close', { duration: 3000 });
        },
        error: () => {
          this.snackBar.open('Failed to delete employee', 'Close', { duration: 4000 });
        },
      });
  }

  trackById(_: number, employee: Employee): number {
    return employee.id;
  }
}
