import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LogEntry } from '../models/log-entry';
import { LogFilters } from '../models/log-filters';

@Injectable({ providedIn: 'root' })
export class DistributedLoggingService {
  constructor(private http: HttpClient) {}

  getLogEntries(filters: LogFilters): Observable<LogEntry[]> {
    return this.http.get<LogEntry[]>('/v1/logs', { params: { ...filters } });
  }
}
