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

  totalCollected = computed(() =>
    this.records()
      .filter((r) => r.status === 'Paid' || r.status === 'Completed')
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

  attentionItems = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.records()
      .filter((r) => {
        const unresolved = r.status === 'Pending' || r.status === 'Processing';
        if (!unresolved) return false;
        return r.serviceType === 'Water Delivery' || new Date(r.dueDate) < today;
      })
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  });

  ngOnInit(): void {
    this.recordService.getRecords().subscribe({
      next: (data) => this.records.set(data),
    });
  }

  isOverdue(rec: ServiceRecord): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(rec.dueDate) < today;
  }
}
