import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecordService } from '../../services/record';
import { ServiceRecord } from '../../models/service-record';
import { RecordCard } from '../../components/record-card/record-card';
import { FormsModule } from '@angular/forms';

interface RecordGroup {
  key: string;
  title: string;
  items: ServiceRecord[];
  totalAmount: number;
}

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
  selectedStatus = signal<'All' | 'Unpaid' | 'Overdue' | 'Settled'>('All');
  sortBy = signal('dueDateAsc');
  groupBy = signal<'none' | 'category' | 'month'>('none');

  ratesExpanded = signal(false);
  electricityRate = signal(12.5);
  waterDeliveryRate = signal(35);
  waterBillRate = signal(150);
  savingRates = signal(false);

  filteredRecords = computed(() => {
    const query = this.searchTerm().toLowerCase().trim();
    const category = this.selectedCategory();
    const sortOption = this.sortBy();
    const statusFilter = this.selectedStatus();

    const filtered = this.records().filter((rec) => {
      const matchesCategory = category === 'All' || rec.serviceType === category;
      const matchesSearch =
        rec.tenantName.toLowerCase().includes(query) ||
        rec.roomNumber.toLowerCase().includes(query);

      const isUnresolved = rec.status === 'Pending' || rec.status === 'Processing';
      let matchesStatus = true;
      if (statusFilter === 'Unpaid') {
        matchesStatus = isUnresolved;
      } else if (statusFilter === 'Overdue') {
        matchesStatus = isUnresolved && this.isOverdue(rec);
      } else if (statusFilter === 'Settled') {
        matchesStatus = rec.status === 'Paid' || rec.status === 'Completed';
      }

      return matchesCategory && matchesSearch && matchesStatus;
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

  filteredTotal = computed(() => this.filteredRecords().reduce((sum, rec) => sum + rec.amount, 0));

  hasActiveFilters = computed(
    () =>
      this.searchTerm().trim() !== '' ||
      this.selectedCategory() !== 'All' ||
      this.selectedStatus() !== 'All' ||
      this.groupBy() !== 'none',
  );

  groupedRecords = computed<RecordGroup[]>(() => {
    const mode = this.groupBy();
    const list = this.filteredRecords();

    if (mode === 'none') {
      return [];
    }

    if (mode === 'category') {
      const categoryOrder: ServiceRecord['serviceType'][] = [
        'Rent',
        'Electricity',
        'Water Bill',
        'Water Delivery',
      ];

      return categoryOrder
        .map((cat) => {
          const items = list.filter((rec) => rec.serviceType === cat);
          return {
            key: cat,
            title: cat,
            items,
            totalAmount: items.reduce((sum, r) => sum + r.amount, 0),
          };
        })
        .filter((group) => group.items.length > 0);
    }

    const monthMap = new Map<string, RecordGroup>();

    for (const rec of list) {
      const date = new Date(rec.dueDate);
      const isValid = !isNaN(date.getTime());
      const key = isValid
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        : 'no-date';
      const title = isValid
        ? date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : 'No Due Date';

      if (!monthMap.has(key)) {
        monthMap.set(key, { key, title, items: [], totalAmount: 0 });
      }
      const group = monthMap.get(key)!;
      group.items.push(rec);
      group.totalAmount += rec.amount;
    }

    const groups = Array.from(monthMap.values());
    return this.sortBy() === 'dueDateDesc'
      ? groups.sort((a, b) => b.key.localeCompare(a.key))
      : groups.sort((a, b) => a.key.localeCompare(b.key));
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
    this.loadRecords();
  }

  isOverdue(rec: ServiceRecord): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(rec.dueDate) < today;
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
          this.ratesExpanded.set(false);
          this.recordService.setFlashMessage('Utility & service rates updated.');
        },
        error: () => this.savingRates.set(false),
      });
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('All');
    this.selectedStatus.set('All');
    this.sortBy.set('dueDateAsc');
    this.groupBy.set('none');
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
