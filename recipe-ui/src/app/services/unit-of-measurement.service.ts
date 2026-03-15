import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UnitOfMeasurement } from '../models/unit-of-measurement';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UnitOfMeasurementService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5247/api/UnitOfMeasurement';

  getAll(): Observable<UnitOfMeasurement[]> {
    return this.http.get<UnitOfMeasurement[]>(this.baseUrl);
  }

  getById(id: number): Observable<UnitOfMeasurement> {
    return this.http.get<UnitOfMeasurement>(`${this.baseUrl}/${id}`);
  }
}
