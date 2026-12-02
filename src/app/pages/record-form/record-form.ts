import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecordService } from '../../services/record';
import { ServiceRecord } from '../../models/service-record';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-record-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './record-form.html',
  styleUrl: './record-form.css',
})
export class RecordForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  recordService = inject(RecordService);

  isEditMode = signal(false);
  recordId = signal<string | null>(null);
  submitting = signal(false);
  errorMessage = signal('');

  recordForm = this.fb.nonNullable.group({
    tenantName: ['', Validators.required],
    roomNumber: ['', Validators.required],
    serviceType: ['Rent' as ServiceRecord['serviceType'], Validators.required],
    amount: [0, [Validators.required, Validators.min(0)]],
    dueDate: [new Date().toISOString().split('T')[0], Validators.required],
    status: ['Pending' as ServiceRecord['status'], Validators.required],
    previousReading: [0],
    currentReading: [0],
    quantity: [1],
    notes: [''],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.recordId.set(id);
      this.recordService.getRecordById(id).subscribe({
        next: (data) => {
          this.recordForm.patchValue({
            tenantName: data.tenantName,
            roomNumber: data.roomNumber,
            serviceType: data.serviceType,
            amount: data.amount,
            dueDate: new Date(data.dueDate).toISOString().split('T')[0],
            status: data.status,
            previousReading: data.previousReading ?? 0,
            currentReading: data.currentReading ?? 0,
            quantity: data.quantity ?? 1,
            notes: data.notes ?? '',
          });
        },
        error: () => this.errorMessage.set('Could not load record for editing.'),
      });
    }
  }

  onCategoryChange(): void {
    const type = this.recordForm.get('serviceType')?.value;
    if (type === 'Water Delivery') {
      this.calculateWaterDeliveryAmount();
    } else if (type === 'Electricity') {
      this.calculateElectricityAmount();
    } else if (type === 'Water Bill') {
      this.recordForm.patchValue({ amount: this.recordService.rates().waterBillRate });
    }
  }

  calculateElectricityAmount(): void {
    const prev = Number(this.recordForm.get('previousReading')?.value || 0);
    const curr = Number(this.recordForm.get('currentReading')?.value || 0);
    const rate = this.recordService.rates().electricityRate;
    if (curr >= prev) {
      const total = Number(((curr - prev) * rate).toFixed(2));
      this.recordForm.patchValue({ amount: total });
    }
  }

  calculateWaterDeliveryAmount(): void {
    const qty = Number(this.recordForm.get('quantity')?.value || 1);
    const rate = this.recordService.rates().waterDeliveryRate;
    if (qty >= 1) {
      this.recordForm.patchValue({ amount: Number((qty * rate).toFixed(2)) });
    }
  }

  electricityKwh(): number {
    const prev = Number(this.recordForm.get('previousReading')?.value || 0);
    const curr = Number(this.recordForm.get('currentReading')?.value || 0);
    return Math.max(0, curr - prev);
  }

  waterQuantity(): number {
    return Math.max(0, Number(this.recordForm.get('quantity')?.value || 0));
  }

  onSubmit(): void {
    if (this.recordForm.invalid) {
      this.recordForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set('');
    const payload = this.recordForm.getRawValue();

    if (this.isEditMode() && this.recordId()) {
      this.recordService.updateRecord(this.recordId()!, payload).subscribe({
        next: () => {
          this.recordService.setFlashMessage('Record updated successfully.');
          this.router.navigate(['/records']);
        },
        error: () => {
          this.errorMessage.set('Failed to update record. Please check inputs.');
          this.submitting.set(false);
        },
      });
    } else {
      this.recordService.createRecord(payload).subscribe({
        next: () => {
          this.recordService.setFlashMessage('New record created successfully.');
          this.router.navigate(['/records']);
        },
        error: () => {
          this.errorMessage.set('Failed to create record. Please check inputs.');
          this.submitting.set(false);
        },
      });
    }
  }
}
