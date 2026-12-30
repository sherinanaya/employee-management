import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import { Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';
import { EmployeeList } from './employee-list';

describe('EmployeeList', () => {
  let component: EmployeeList;
  let fixture: ComponentFixture<EmployeeList>;
  let employeesResponse: Observable<unknown>;
  let pendingResponse: Subject<Employee[]>;

  const employee: Employee = {
    id: 1,
    name: 'Sherin',
    email: 'sherin@gmail.com',
    department: 'Engineering',
    designation: 'Software Developer',
    status: 'Active'
  };

  const employeeService = {
    getEmployees: () => employeesResponse,
    deleteEmployee: () => of(undefined)
  };

  beforeEach(async () => {
    pendingResponse = new Subject<Employee[]>();
    employeesResponse = pendingResponse;

    await TestBed.configureTestingModule({
      imports: [EmployeeList],
      providers: [
        provideRouter([]),
        { provide: EmployeeService, useValue: employeeService },
        {
          provide: ToastService,
          useValue: { showSuccess: () => {}, showError: () => {} }
        },
        { provide: ActivatedRoute, useValue: { snapshot: {} } }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeList);
    component = fixture.componentInstance;
  });

  it('clears loading when employee data arrives', () => {
    fixture.detectChanges();
    expect(component.loading).toBe(true);
    expect(fixture.nativeElement.querySelector('.loading')).not.toBeNull();

    pendingResponse.next([employee]);
    pendingResponse.complete();
    fixture.detectChanges();

    expect(component.loading).toBe(false);
    expect(component.employees).toEqual([employee]);
    expect(component.filteredEmployees).toEqual([employee]);
    expect(fixture.nativeElement.querySelector('.loading')).toBeNull();
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Sherin');
  });

  it('shows the highest employee IDs first', () => {
    fixture.detectChanges();
    pendingResponse.next([
      { ...employee, id: 2 },
      { ...employee, id: 10 },
      { ...employee, id: 7 }
    ]);
    pendingResponse.complete();

    expect(component.filteredEmployees.map(item => item.id)).toEqual([10, 7, 2]);
  });

  it('shows an error and allows retry after a failed request', () => {
    employeesResponse = throwError(() => new Error('API unavailable'));

    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.error-message').textContent)
      .toContain('Unable to load employees');

    expect(component.loading).toBe(false);
    expect(component.errorMessage).toContain('Unable to load employees');

    employeesResponse = of([employee]);
    fixture.nativeElement.querySelector('.error-message button').click();
    fixture.detectChanges();

    expect(component.loading).toBe(false);
    expect(component.errorMessage).toBe('');
    expect(component.employees).toEqual([employee]);
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Sherin');
  });

  it('shows an error if the API response is not an employee array', () => {
    employeesResponse = of(null);

    component.loadEmployees();

    expect(component.loading).toBe(false);
    expect(component.errorMessage).toContain('invalid data');
  });
});
