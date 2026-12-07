
import { Component, ChangeDetectionStrategy, inject } from "@angular/core";
import { RouterLink, Router } from "@angular/router";
import { HttpClient } from "@angular/common/http";

@Component({
    selector: 'app-login',
    template: `
        <div class="page">
            <h3>Log in</h3>
            <div class="login-fields">
                <div class="field">
                    <label for="username">Username</label>
                    <input #username id="username" type="text" placeholder="username"/>
                </div>
                <div class="field">
                    <label for="password">Password</label>
                    <input #password id="password" type="password" placeholder="password"/>
                </div>
                <div class="actions">
                    <button class="brand-button" routerLink="">Back to home</button>
                    <button class="brand-button" (click)="handleLogin(username.value, password.value)">Log in</button>
                </div>
            </div>
        </div>
    `,
    styles: `
        .login-fields {
            width: 100%;
            max-width: 360px;
            margin: 0 auto;
        }
        .field {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            margin-bottom: 1.25rem;
            text-align: left;
        }
        input {
            box-sizing: border-box;
            width: 100%;
            border: 1px solid #858595;
            border-radius: 6px;
            padding: 0.75rem;
            font: inherit;
        }
        input:focus-visible {
            outline: 2px solid var(--uh-blue);
            outline-offset: 2px;
        }
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink]
})
export class LoginComponent {
    private http = inject(HttpClient);
    private router = inject(Router);
    loginMessage = '';
    handleLogin(user: string, pass: string) {
        this.loginMessage = '';
        this.http.post<{ success: boolean; message: string; patientId: number }>(
            'http://localhost:3000/api/login',
            {
                username: user,
                password: pass
            }, {
                withCredentials: true
            }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.loginMessage = 'Login successful!';
                    this.router.navigate(['/medication_record', response.patientId]);
                } else {
                    this.loginMessage = response.message;
                }
            },
            error: (error) => {
                if (error.status === 401) {
                    this.loginMessage = 'Invalid username or password.';
                } else {
                    this.loginMessage = 'Could not connect to the backend.';
                }
                console.error("Login failed", error);
            }
        });
    }
}
