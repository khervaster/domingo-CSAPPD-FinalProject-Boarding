import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecordService } from '../../services/record';
import { ServiceRecord } from '../../models/service-record';
import { RecordCard } from '../../components/record-card/record-card';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [CommonModule, RecordCard, FormsModule],
  templateUrl: './record-list.html',
  styleUrl: './record-list.css',
})
export class RecordList implements OnInit {
  recordService = inject(RecordService);

  records = signal<ServiceRecord[]>([]);
  searchTerm = signal('');
  selectedCategory = signal('All');
  sortBy = signal('dueDateAsc');

  electricityRate = signal(12.5);
  waterDeliveryRate = signal(35);
  waterBillRate = signal(150);
  savingRates = signal(false);

  filteredRecords = computed(() => {
    const query = this.searchTerm().toLowerCase().trim();
    const category = this.selectedCategory();
    const sortOption = this.sortBy();

    const filtered = this.records().filter((rec) => {
      const matchesCategory = category === 'All' || rec.serviceType === category;
      const matchesSearch =
        rec.tenantName.toLowerCase().includes(query) ||
        rec.roomNumber.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sortOption === 'dueDateAsc') {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (sortOption === 'dueDateDesc') {
        return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
      }
      if (sortOption === 'amountDesc') {
        return b.amount - a.amount;
      }
      return a.amount - b.amount;
    });
  });

  constructor() {
    effect(() => {
      const current = this.recordService.rates();
      this.electricityRate.set(current.electricityRate);
      this.waterDeliveryRate.set(current.waterDeliveryRate);
      this.waterBillRate.set(current.waterBillRate);
    });
  }

  ngOnInit(): void {
    this.recordService.getRecords().subscribe({
      next: (data) => this.records.set(data),
    });
  }
  loadRecords(): void {
    this.recordService.getRecords().subscribe({
      next: (data) => this.records.set(data),
    });
  }

  saveRates(): void {
    this.savingRates.set(true);
    this.recordService
      .updateRates({
        electricityRate: Number(this.electricityRate()),
        waterDeliveryRate: Number(this.waterDeliveryRate()),
        waterBillRate: Number(this.waterBillRate()),
      })
      .subscribe({
        next: () => {
          this.savingRates.set(false);
          this.recordService.setFlashMessage('Utility & service rates updated.');
        },
        error: () => this.savingRates.set(false),
      });
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('All');
    this.sortBy.set('dueDateAsc');
  }

  handleStatusComplete(record: ServiceRecord): void {
    if (!record._id) return;
    const nextStatus = record.serviceType === 'Water Delivery' ? 'Completed' : 'Paid';
    this.recordService.updateRecord(record._id, { status: nextStatus }).subscribe({
      next: (updated) => {
        this.records.update((list) =>
          list.map((item) => (item._id === updated._id ? updated : item)),
        );
        this.recordService.setFlashMessage(
          `Marked ${record.roomNumber} (${record.serviceType}) as ${nextStatus}.`,
        );
      },
    });
  }

  handleDelete(id: string): void {
    const confirmed = window.confirm('Are you sure you want to permanently delete this record?');
    if (!confirmed) return;

    this.recordService.deleteRecord(id).subscribe({
      next: () => {
        this.records.update((list) => list.filter((item) => item._id !== id));
        this.recordService.setFlashMessage('Record deleted successfully.');
      },
    });
  }
}
