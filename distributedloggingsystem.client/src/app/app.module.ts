import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { AuthInterceptor } from 'src/interceptors/auth-interceptor.service';
import { AppComponent } from './app.component';
import { DistributedLoggingListComponent } from './components/distributed-logging-list/distributed-logging-list.component';
import { LoginComponent } from './components/login/login.component';

@NgModule({
  declarations: [AppComponent, DistributedLoggingListComponent, LoginComponent],
  imports: [BrowserModule, HttpClientModule, ReactiveFormsModule],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
