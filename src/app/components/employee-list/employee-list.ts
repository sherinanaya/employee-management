import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';


@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {

  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];

  searchText = '';
  selectedDepartment = '';
  selectedStatus = '';

  sortColumn = 'id';
  sortDirection: 'asc' | 'desc' = 'desc';

  loading = false;
  errorMessage = '';

  departments = [
    'Engineering',
    'Human Resources',
    'Finance',
    'Marketing',
    'Sales'
  ];

  constructor(
    private employeeService: EmployeeService,
    private toastService: ToastService,
    private router: Router,
    private cdr: ChangeDetectorRef

  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  // Fetch employees from API
  
  loadEmployees(): void {

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.employeeService.getEmployees()
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (data) => {
          if (!Array.isArray(data)) {
            this.errorMessage =
              'The employee service returned invalid data. Please try again.';
            return;
          }

          this.employees = data;
          this.applyFilters();
        },
        error: (error) => {
          console.error('API Error:', error);
          this.errorMessage =
            'Unable to load employees. Please check your API server and try again.';
        }
      });
  }


  // Search and filter employees
  applyFilters(): void {

    let result = [...this.employees];

    // Search by employee name
    if (this.searchText.trim()) {
      result = result.filter(employee =>
        employee.name.toLowerCase().includes(
          this.searchText.trim().toLowerCase()
        )
      );
    }

    // Filter by department
    if (this.selectedDepartment) {
      result = result.filter(employee =>
        employee.department === this.selectedDepartment
      );
    }

    // Filter by status
    if (this.selectedStatus) {
      result = result.filter(employee =>
        employee.status === this.selectedStatus
      );
    }

    this.filteredEmployees = result;
    this.sortEmployees();
  }

  // Sort table columns
  sortBy(column: string): void {

    if (this.sortColumn === column) {
      this.sortDirection =
        this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.sortEmployees();
  }

  sortEmployees(): void {

    if (!this.sortColumn) {
      return;
    }

    this.filteredEmployees.sort((a, b) => {

      const valueA = a[this.sortColumn as keyof Employee] ?? '';
      const valueB = b[this.sortColumn as keyof Employee] ?? '';
      const comparison =
        typeof valueA === 'number' && typeof valueB === 'number'
          ? valueA - valueB
          : String(valueA).toLowerCase().localeCompare(
              String(valueB).toLowerCase()
            );

      return this.sortDirection === 'asc'
        ? comparison
        : -comparison;
    });
  }

  // Navigate to edit form
  editEmployee(id?: number): void {

    if (id === undefined) {
      return;
    }

    this.router.navigate(['/employees/edit', id]);
  }

  // Delete employee
  deleteEmployee(employee: Employee): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.name}?`
    );

    if (!confirmed || employee.id === undefined) {
      return;
    }

    this.employeeService.deleteEmployee(employee.id).subscribe({

      next: () => {
        this.employees = this.employees.filter(
          e => e.id !== employee.id
        );

        this.applyFilters();

        this.toastService.showSuccess(
          'Employee deleted successfully!'
        );
      },

      error: () => {
        this.toastService.showError(
          'Unable to delete employee. Please try again.'
        );
      }

    });
  }

}
