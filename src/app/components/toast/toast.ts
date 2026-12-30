import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ToastService, ToastMessage } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.html',
  styleUrl: './toast.css'
})
export class Toast implements OnInit, OnDestroy {

  toast: ToastMessage | null = null;

  private subscription?: Subscription;
  private timeoutId?: ReturnType<typeof setTimeout>;

  constructor(private toastService: ToastService) {}

  ngOnInit(): void {
    this.subscription = this.toastService.toast$.subscribe(
      (message) => {
        this.toast = message;

        if (this.timeoutId) {
          clearTimeout(this.timeoutId);
        }

        if (message) {
          this.timeoutId = setTimeout(() => {
            this.toastService.clear();
          }, 3000);
        }
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }
}
