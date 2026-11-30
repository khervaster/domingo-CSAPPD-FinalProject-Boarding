import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServiceRecord } from '../../models/service-record';

@Component({
  selector: 'app-record-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './record-card.html',
  styleUrl: './record-card.css',
})
export class RecordCard {
  record = input.required<ServiceRecord>();
  role = input.required<'Boarder' | 'Management'>();

  markComplete = output<ServiceRecord>();
  deleteRecord = output<string>();

  isOverdue(): boolean {
    const rec = this.record();
    if (rec.status === 'Paid' || rec.status === 'Completed') {
      return false;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(rec.dueDate) < today;
  }
}
