import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Employee {
  _id?: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  employees: Employee[] = [];
  searchText = '';
  selectedDepartment = 'All';
  showForm = false;
  editing = false;
  loading = false;
  message = '';
  error = '';
  departments = ['IT', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations'];
  employee: Employee = this.emptyEmployee();

  constructor(private http: HttpClient) {}

  ngOnInit(): void { this.loadEmployees(); }

  emptyEmployee(): Employee {
    return {
      employeeId: '', name: '', email: '', phone: '',
      department: 'IT', designation: '', salary: 0,
      joiningDate: new Date().toISOString().slice(0, 10)
    };
  }

  get filteredEmployees(): Employee[] {
    const term = this.searchText.toLowerCase().trim();
    return this.employees.filter((emp) => {
      const matchesText = [emp.name, emp.employeeId, emp.email]
        .some((value) => value.toLowerCase().includes(term));
      return matchesText &&
        (this.selectedDepartment === 'All' || emp.department === this.selectedDepartment);
    });
  }

  get departmentCount(): number {
    return new Set(this.employees.map((emp) => emp.department)).size;
  }

  get totalSalary(): number {
    return this.employees.reduce((sum, emp) => sum + Number(emp.salary || 0), 0);
  }

  loadEmployees(): void {
    this.loading = true;
    this.http.get<Employee[]>('/api/employees').subscribe({
      next: (data) => { this.employees = data; this.loading = false; },
      error: (err) => {
        this.error = err.error?.message || 'Could not load employees. Check your database connection.';
        this.loading = false;
      }
    });
  }

  openAddForm(): void {
    this.employee = this.emptyEmployee();
    this.editing = false;
    this.showForm = true;
    this.message = '';
    this.error = '';
  }

  editEmployee(emp: Employee): void {
    this.employee = { ...emp, joiningDate: emp.joiningDate.slice(0, 10) };
    this.editing = true;
    this.showForm = true;
    this.message = '';
    this.error = '';
  }

  saveEmployee(): void {
    const e = this.employee;
    if (!e.employeeId.trim() || e.name.trim().length < 2 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email) ||
        !/^[0-9]{10}$/.test(e.phone) || !e.designation.trim() ||
        !e.joiningDate || !Number.isFinite(Number(e.salary)) || Number(e.salary) < 0) {
      this.error = 'Please complete all fields with valid information.';
      return;
    }

    const request = this.editing
      ? this.http.put<Employee>(`/api/employees/${e._id}`, e)
      : this.http.post<Employee>('/api/employees', e);

    request.subscribe({
      next: () => {
        this.showForm = false;
        this.message = this.editing ? 'Employee updated successfully.' : 'Employee added successfully.';
        this.error = '';
        this.loadEmployees();
      },
      error: (err) => { this.error = err.error?.message || 'Unable to save employee.'; }
    });
  }

  deleteEmployee(id?: string): void {
    if (!id || !confirm('Are you sure you want to delete this employee?')) return;
    this.http.delete(`/api/employees/${id}`).subscribe({
      next: () => { this.message = 'Employee deleted successfully.'; this.error = ''; this.loadEmployees(); },
      error: (err) => { this.error = err.error?.message || 'Unable to delete employee.'; }
    });
  }

  cancelForm(): void { this.showForm = false; this.error = ''; }
  trackById(index: number, employee: Employee): string { return employee._id || employee.employeeId; }
}