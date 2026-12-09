import { Component, ChangeDetectionStrategy, inject } from "@angular/core";
import { RouterLink, Router } from "@angular/router";
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from "@angular/common/http";

@Component({
    selector: 'app-login',
    template: `
        <div class="page">
            <h3>Log in</h3>
            <p>{{ loginMessage }}</p>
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
    private route = inject(ActivatedRoute);
    loginMessage = '';
    handleLogin(user: string, pass: string) {
        this.loginMessage = '';
        const patientId = Number(this.route.snapshot.paramMap.get('patientId'));
        // Make sure the URL contains a valid patient ID.
        if (!Number.isInteger(patientId) || patientId <= 0) {
            this.loginMessage = 'Invalid patient record link.';
            return;
        }
        this.http.post<{ success: boolean; message: string; patientId: number; role: string }>(
            'http://localhost:3000/api/login',
            {
                username: user,
                password: pass,
                patientId: patientId
            }, {
                withCredentials: true
            }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.loginMessage = 'Login successful!';
                    this.router.navigate(['/medication_record', patientId]);
                } else {
                    this.loginMessage = response.message;
                }
            },
            error: (error) => {
                if (error.status === 401) {
                    this.loginMessage = 'Invalid username or password.';
                } else if (error.status === 403) {
                    this.loginMessage = 'Unauthorized to view patient record.';
                } else if (error.status === 404) {
                    this.loginMessage = 'Patient record not found.';
                } else if (error.status === 400) {
                    this.loginMessage = 'Invalid link for patient record.';
                } else {
                    this.loginMessage = 'Could not connect to the backend.';
                }
                console.error("Login failed", error);
            }
        });
    }
}
