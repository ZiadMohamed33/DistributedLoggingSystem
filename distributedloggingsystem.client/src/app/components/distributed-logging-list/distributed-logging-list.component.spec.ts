import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { DistributedLoggingListComponent } from './distributed-logging-list.component';

describe('DistributedLoggingListComponent', () => {
  const log = { id: 1, service: 'orders-api', level: 'ERROR', message: 'Payment timed out', timestamp: '2026-01-15T10:30:00Z' };

  let fixture: ComponentFixture<DistributedLoggingListComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DistributedLoggingListComponent],
      imports: [HttpClientTestingModule, ReactiveFormsModule],
    });
    fixture = TestBed.createComponent(DistributedLoggingListComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('lists the logs', () => {
    http.expectOne('/v1/logs').flush([log]);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Payment timed out');
  });

  it('sends only the filters that are set, with times in UTC', () => {
    http.expectOne('/v1/logs').flush([]);

    fixture.componentInstance.form.patchValue({ service: ' orders-api ', startTime: '2026-01-15T10:30' });
    fixture.componentInstance.search();

    const { params } = http.expectOne((request) => request.url === '/v1/logs').request;
    expect(params.keys()).toEqual(['service', 'startTime']);
    expect(params.get('service')).toBe('orders-api');
    expect(params.get('startTime')).toBe(new Date('2026-01-15T10:30').toISOString());
  });

  it('shows an error and can search again', () => {
    http.expectOne('/v1/logs').flush(null, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.error')).not.toBeNull();

    fixture.componentInstance.search();
    http.expectOne('/v1/logs').flush([log]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.error')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(1);
  });
});
