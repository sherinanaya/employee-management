import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Observable, Subject, throwError } from 'rxjs';
import { Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';
import { EmployeeForm } from './employee-form';

describe('EmployeeForm', () => {
  let component: EmployeeForm;
  let fixture: ComponentFixture<EmployeeForm>;
  let employeeResponse: Observable<Employee>;
  let pendingEmployeeResponse: Subject<Employee>;
  let requestedId: number | undefined;
  let routeId: string | null;

  const employee: Employee = {
    id: 1,
    name: 'Sherin',
    email: 'sherin@gmail.com',
    department: 'Engineering',
    designation: 'Software Developer',
    status: 'Active'
  };

  const employeeService = {
    getEmployeeById: (id: number) => {
      requestedId = id;
      return employeeResponse;
    }
  };

  beforeEach(async () => {
    pendingEmployeeResponse = new Subject<Employee>();
    employeeResponse = pendingEmployeeResponse;
    requestedId = undefined;
    routeId = '1';

    await TestBed.configureTestingModule({
      imports: [EmployeeForm],
      providers: [
        provideRouter([]),
        { provide: EmployeeService, useValue: employeeService },
        {
          provide: ToastService,
          useValue: { showSuccess: () => {}, showError: () => {} }
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => routeId } } }
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeForm);
    component = fixture.componentInstance;
  });

  it('fetches and patches the employee form by route ID', () => {
    component.ngOnInit();
    expect(component.loading).toBe(true);
    expect(requestedId).toBe(1);

    pendingEmployeeResponse.next(employee);
    pendingEmployeeResponse.complete();

    expect(component.loading).toBe(false);
    expect(component.employeeForm.value).toEqual({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      status: employee.status
    });
  });

  it('shows an error and leaves the form available when the request fails', () => {
    employeeResponse = throwError(() => new Error('API unavailable'));

    component.ngOnInit();

    expect(component.loading).toBe(false);
    expect(component.employeeLoadFailed).toBe(true);
    expect(component.errorMessage).toContain('Unable to load employee details');
    expect(component.employeeForm).toBeDefined();
  });

  it('handles invalid employee IDs without making an API request', () => {
    routeId = 'not-a-number';

    component.ngOnInit();

    expect(requestedId).toBeUndefined();
    expect(component.loading).toBe(false);
    expect(component.employeeLoadFailed).toBe(true);
    expect(component.errorMessage).toContain('Invalid employee ID');
  });

  it('handles a response for a different employee ID', () => {
    component.ngOnInit();
    pendingEmployeeResponse.next({ ...employee, id: 2 });
    pendingEmployeeResponse.complete();

    expect(component.loading).toBe(false);
    expect(component.employeeLoadFailed).toBe(true);
    expect(component.errorMessage).toContain('not found');
  });
});
