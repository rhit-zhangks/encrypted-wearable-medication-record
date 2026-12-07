
import { Component, inject, ChangeDetectorRef } from "@angular/core";
import { Router } from "@angular/router";
import { AuthService } from "../auth/auth.service";
import { DatePipe } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { ActivatedRoute } from "@angular/router";

interface Patient {
    patient_id: number;
    full_name: string;
}

interface Prescription {
    prescription_id: number;
    prescription_name: string;
    common_name: string;
    usage: string;
    prescribing_doctor: string;
    prescription_date: string;
    dosage_amount: number;
    dosage_unit: string;
    frequency: string;
    last_verifier: string;
    verification_date: string;
}

interface MedicationRecord {
    id: number;
    doctor: string;
    prescribedOn: string;
    name: string;
    common_name: string;
    usage: string;
    dosage: string;
    frequency: string;
    verifier: string;
    verifiedOn: string;
}

@Component({
    selector: 'app-medication-records',
    standalone: true,
    imports: [DatePipe],
    template: `
        <button class="brand-button" (click)="logout()">Log Out</button>
        <h2>{{ patient?.full_name || 'Medication Record' }}</h2>
        <p>{{ statusMessage }}</p>
        <table>
            <thead>
                <tr>
                    <th>Doctor</th>
                    <th>Name</th>
                    <th>Common Name</th>
                    <th>Usage</th>
                    <th>Dosage / Frequency</th>
                    <th>Last verified by</th>
                </tr>
            </thead>
            <tbody>
                @for (record of medicationRecords; track record.id) {
                    <tr>
                        <td>
                            {{ record.doctor }}
                            <small>{{ record.prescribedOn | date: 'mediumDate' }}</small>
                        </td>
                        <td>{{ record.name }}</td>
                        <td>{{ record.common_name }}</td>
                        <td>{{ record.usage }}</td>
                        <td>
                            <span class="dose">
                                <span>{{ record.dosage }}</span>
                                <span class="slash">/</span>
                                <span>{{ record.frequency }}</span>
                            </span>
                        </td>
                        <td>
                            {{ record.verifier }}
                            <small>{{ record.verifiedOn | date: 'mediumDate' }}</small>
                        </td>
                    </tr>
                }
            </tbody>
        </table>
    `,
    styles: `
        table {
            border: 4px double #333;
            border-collapse: collapse;
        }
        th, td {
            border: 4px double #333;
            padding: 0.5rem 0.75rem;
            text-align: left;
        }
        small {
            display: block;
            font-size: 0.75em;
            color: #666;
        }
        .dose {
            display: grid;
            grid-template-columns: 5fr auto 6fr;
            align-items: center;
            column-gap: 0.75rem;
            white-space: nowrap;
        }
        .dose span:first-child {
            text-align: right;
        }
        .slash {
            font-size: 2em;
            font-weight: 200;
            line-height: 1;
            color: #666;
        }
    `
})
export class MedicationRecordsComponent {
    private http = inject(HttpClient);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private router = inject(Router);
    private authService = inject(AuthService);
    patient: Patient | null = null;
    medicationRecords: MedicationRecord[] = [];
    statusMessage = 'Loading medication record...';
    constructor() {
        this.route.paramMap.subscribe(params => {
            const patientId = params.get('patientId');
            if (!patientId) {
                this.statusMessage =
                    'No patient ID provided. Demo mode is not loaded here.';
                return;
            }
            this.loadPatient(Number(patientId));
        });
    }
    loadPatient(patientId: number) {
        this.http.get<Patient>(
            `http://localhost:3000/api/patients/${patientId}`, {
                withCredentials: true
            }).subscribe({
            next: patient => {
                this.patient = patient;
                this.cdr.markForCheck();
            },
            error: error => {
                console.error('Could not load patient:', error);
                this.statusMessage = 'Could not load patient information.';
                this.cdr.markForCheck();
            }
        });
        this.http.get<Prescription[]>(
            `http://localhost:3000/api/patients/${patientId}/prescriptions`, {
                withCredentials: true
            }).subscribe({
            next: prescriptions => {
                this.medicationRecords = prescriptions.map(p => ({
                    id: p.prescription_id,
                    doctor: p.prescribing_doctor,
                    prescribedOn: p.prescription_date,
                    name: p.prescription_name,
                    common_name: p.common_name,
                    usage: p.usage,
                    dosage: `${p.dosage_amount}${p.dosage_unit}`,
                    frequency: p.frequency,
                    verifier: p.last_verifier,
                    verifiedOn: p.verification_date
                }));
                this.statusMessage = this.medicationRecords.length
                    ? ''
                    : 'No prescriptions found for this patient.';

                this.cdr.markForCheck();
            },
            error: error => {
                console.error('Could not load prescriptions:', error);
                this.statusMessage = 'Could not load prescriptions.';
                this.cdr.markForCheck();
            }
        });
    }
    
    logout() {
        this.authService.logout().subscribe({
            next: () => {
                this.router.navigate(['/login'], { replaceUrl: true });
            },
            error: error => {
                console.error('Logout failed:', error);
                this.statusMessage = 'Could not log out. Please try again.';
                this.cdr.markForCheck();
            }
        });
    }
}
