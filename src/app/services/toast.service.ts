import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  message: string;
  type: 'success' | 'error';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  private toastSubject = new BehaviorSubject<ToastMessage | null>(null);

  toast$ = this.toastSubject.asObservable();

  showSuccess(message: string): void {
    this.toastSubject.next({
      message,
      type: 'success'
    });
  }

  showError(message: string): void {
    this.toastSubject.next({
      message,
      type: 'error'
    });
  }

  clear(): void {
    this.toastSubject.next(null);
  }
}
