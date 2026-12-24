import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({
      declarations: [AppComponent],
      imports: [HttpClientTestingModule],
      schemas: [NO_ERRORS_SCHEMA],
    });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  afterEach(() => sessionStorage.clear());

  it('shows the login form when nobody is signed in', () => {
    const page = render();

    expect(page.querySelector('app-login')).not.toBeNull();
    expect(page.querySelector('app-distributed-logging-list')).toBeNull();
  });

  it('shows the logs when somebody is signed in', () => {
    sessionStorage.setItem('authToken', 'token');

    const page = render();

    expect(page.querySelector('app-login')).toBeNull();
    expect(page.querySelector('app-distributed-logging-list')).not.toBeNull();
  });
});
