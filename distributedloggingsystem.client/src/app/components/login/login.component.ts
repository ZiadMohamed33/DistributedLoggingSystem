import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  readonly form = this.formBuilder.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  loading = false;
  error = '';

  constructor(
    private formBuilder: NonNullableFormBuilder,
    private authService: AuthService
  ) {}

  signIn(): void {
    const { username, password } = this.form.getRawValue();
    this.loading = true;
    this.error = '';

    this.authService
      .signIn(username, password)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        error: (error: HttpErrorResponse) => {
          this.error =
            error.status === 401
              ? 'Wrong username or password.'
              : "Couldn't reach the server. Check that the API is running, then try again.";
        },
      });
  }
}
