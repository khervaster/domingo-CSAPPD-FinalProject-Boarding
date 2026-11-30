import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecordService } from '../../services/record';
import { ServiceRecord } from '../../models/service-record';
import { RecordCard } from '../../components/record-card/record-card';

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [CommonModule, RecordCard],
  templateUrl: './record-list.html',
  styleUrl: './record-list.css',
})
export class RecordList implements OnInit {
  recordService = inject(RecordService);
  records = signal<ServiceRecord[]>([]);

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
