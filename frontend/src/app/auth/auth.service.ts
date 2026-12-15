import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/api';
    checkSession(): Observable<{ loggedIn: boolean; patientId: number }> {
        return this.http.get<{ loggedIn: boolean; patientId: number }>(
            `${this.apiUrl}/session`,
            { withCredentials: true }
        );
    }
    logout(): Observable<{ success: boolean; message: string }> {
        return this.http.post<{ success: boolean; message: string }>(
            `${this.apiUrl}/logout`,
            {},
            { withCredentials: true }
        );
    }
}
