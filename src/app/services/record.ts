import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ServiceRecord } from '../models/service-record';

@Injectable({
  providedIn: 'root',
})
export class RecordService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/records';

  currentRole = signal<'Boarder' | 'Management'>('Management');
  flashMessage = signal<string>('');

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
}
