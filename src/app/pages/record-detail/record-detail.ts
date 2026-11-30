import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecordService } from '../../services/record';
import { ServiceRecord } from '../../models/service-record';

@Component({
  selector: 'app-record-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './record-detail.html',
  styleUrl: './record-detail.css',
})
export class RecordDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  recordService = inject(RecordService);

  record = signal<ServiceRecord | null>(null);
  errorMessage = signal('');

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.recordService.getRecordById(id).subscribe({
        next: (data) => this.record.set(data),
        error: () => this.errorMessage.set('Record not found or invalid ID.'),
      });
    }
  }

  deleteItem(id: string): void {
    if (!window.confirm('Delete this record permanently?')) return;
    this.recordService.deleteRecord(id).subscribe({
      next: () => {
        this.recordService.setFlashMessage('Record deleted successfully.');
        this.router.navigate(['/records']);
      },
    });
  }
}
