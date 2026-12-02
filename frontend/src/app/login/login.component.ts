import { Component, ChangeDetectionStrategy } from "@angular/core";
import { RouterLink } from "@angular/router";
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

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

    handleLogin(user: string, pass: string) {
        this.http.post('http://localhost:3000/api/login', { username: user, password: pass })
            .subscribe({
                next: (response) => {
                    console.log("Login successful", response);
                    this.router.navigate(['/medication_record']);
                },
                error: (error) => {
                    console.error("Login failed", error);
                }
            });
    }
}
