import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ServiceRecord, RateConfig } from '../models/service-record';

@Injectable({
  providedIn: 'root',
})
export class RecordService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/records';
  private ratesUrl = 'http://localhost:3000/api/rates';

  currentRole = signal<'Boarder' | 'Management'>('Management');
  flashMessage = signal<string>('');
  rates = signal<RateConfig>({
    electricityRate: 12.5,
    waterDeliveryRate: 35,
    waterBillRate: 150
  });

  constructor() {
    this.loadRates();
  }

  toggleRole(): void {
    this.currentRole.update((role) => (role === 'Management' ? 'Boarder' : 'Management'));
  }

  setFlashMessage(message: string): void {
    this.flashMessage.set(message);
    setTimeout(() => this.flashMessage.set(''), 3500);
  }

  getRecords(): Observable<ServiceRecord[]> {
    return this.http.get<ServiceRecord[]>(this.apiUrl);
  }

  getRecordById(id: string): Observable<ServiceRecord> {
    return this.http.get<ServiceRecord>(`${this.apiUrl}/${id}`);
  }

  createRecord(record: ServiceRecord): Observable<ServiceRecord> {
    return this.http.post<ServiceRecord>(this.apiUrl, record);
  }

  updateRecord(id: string, record: Partial<ServiceRecord>): Observable<ServiceRecord> {
    return this.http.put<ServiceRecord>(`${this.apiUrl}/${id}`, record);
  }

  deleteRecord(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  loadRates(): void {
    this.http.get<RateConfig>(this.ratesUrl).subscribe({
      next: data => this.rates.set(data)
    });
  }

  updateRates(rates: RateConfig): Observable<RateConfig> {
    return this.http.put<RateConfig>(this.ratesUrl, rates).pipe(
      tap(updated => this.rates.set(updated))
    );
  }
}
