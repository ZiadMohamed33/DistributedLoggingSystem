import { Component } from '@angular/core';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  readonly signedIn$ = this.authService.signedIn$;

  constructor(private authService: AuthService) {}

  signOut(): void {
    this.authService.signOut();
  }
}
