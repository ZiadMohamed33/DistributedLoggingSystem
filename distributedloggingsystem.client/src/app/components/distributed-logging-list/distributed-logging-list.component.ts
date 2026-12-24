import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { Subject, catchError, of, startWith, switchMap } from 'rxjs';
import { LogEntry } from '../../models/log-entry';
import { LogFilters } from '../../models/log-filters';
import { DistributedLoggingService } from '../../services/distributedlogging.service';

@Component({
  selector: 'app-distributed-logging-list',
  templateUrl: './distributed-logging-list.component.html',
  styleUrls: ['./distributed-logging-list.component.css'],
})
export class DistributedLoggingListComponent implements OnInit {
  readonly levels = ['DEBUG', 'INFO', 'WARNING', 'ERROR'];

  readonly form = this.formBuilder.group({
    service: '',
    level: '',
    startTime: '',
    endTime: '',
  });

  logs: LogEntry[] = [];
  loading = false;
  error = '';

  private readonly searches = new Subject<void>();
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private formBuilder: NonNullableFormBuilder,
    private loggingService: DistributedLoggingService
  ) {}

  ngOnInit(): void {
    this.searches
      .pipe(
        startWith(undefined),
        // A new search replaces one that is still running.
        switchMap(() => {
          this.loading = true;
          this.error = '';

          return this.loggingService.getLogEntries(this.getFilters()).pipe(
            catchError(() => {
              this.error = "Couldn't load the logs. Try again.";
              return of<LogEntry[]>([]);
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((logs) => {
        this.logs = logs;
        this.loading = false;
      });
  }

  search(): void {
    this.searches.next();
  }

  clear(): void {
    this.form.reset();
    this.search();
  }

  private getFilters(): LogFilters {
    const { service, level, startTime, endTime } = this.form.getRawValue();

    return {
      ...(service.trim() && { service: service.trim() }),
      ...(level && { level }),
      // The inputs hold local time and the API expects UTC.
      ...(startTime && { startTime: new Date(startTime).toISOString() }),
      ...(endTime && { endTime: new Date(endTime).toISOString() }),
    };
  }
}
