import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [HttpClientTestingModule, ReactiveFormsModule],
    });
    fixture = TestBed.createComponent(LoginComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.componentInstance.form.setValue({ username: 'user', password: 'pass' });
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('keeps the token after signing in', () => {
    fixture.componentInstance.signIn();

    const request = http.expectOne('/auth/token');
    expect(request.request.body).toEqual({ username: 'user', password: 'pass' });
    request.flush({ token: 'abc' });

    expect(TestBed.inject(AuthService).getAuthToken()).toBe('abc');
  });

  it('says when the username or password is wrong', () => {
    fixture.componentInstance.signIn();
    http.expectOne('/auth/token').flush(null, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.error').textContent).toContain('Wrong username or password');
    expect(TestBed.inject(AuthService).getAuthToken()).toBeNull();
  });
});
