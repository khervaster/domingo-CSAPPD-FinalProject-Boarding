import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RecordService } from '../../services/record';
import { ServiceRecord } from '../../models/service-record';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  recordService = inject(RecordService);
  records = signal<ServiceRecord[]>([]);

  totalUnpaid = computed(() =>
    this.records()
      .filter((r) => r.status === 'Pending' || r.status === 'Processing')
      .reduce((sum, r) => sum + r.amount, 0),
  );

  pendingDeliveries = computed(
    () =>
      this.records().filter(
        (r) =>
          r.serviceType === 'Water Delivery' &&
          (r.status === 'Pending' || r.status === 'Processing'),
      ).length,
  );

  overdueCount = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.records().filter(
      (r) => (r.status === 'Pending' || r.status === 'Processing') && new Date(r.dueDate) < today,
    ).length;
  });

  ngOnInit(): void {
    this.recordService.getRecords().subscribe({
      next: (data) => this.records.set(data),
    });
  }
}
