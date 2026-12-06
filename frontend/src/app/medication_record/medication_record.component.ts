import { Component, inject, ChangeDetectorRef, ElementRef, LOCALE_ID } from "@angular/core";
import { DatePipe, formatDate } from "@angular/common";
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
                            <div class="cell-content">
                                <div id="doctor-info">
                                    <input placeholder="[doctor]" [value]="record.doctor" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event); fillDate($event)">
                                    <small>
                                        <input placeholder="[prescribed on]" [value]="record.prescribedOn | date: 'mediumDate'" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event)">
                                    </small>
                                </div>
                                @if (showCRUD) {
                                    <span class="edit-button" (click)="focusFirst($event)">✎</span>
                                }
                            </div>
                        </td>
                        <td>
                            <div class="cell-content">
                                <input placeholder="[name]" [value]="record.name" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event)">
                                @if (showCRUD) {
                                    <span class="edit-button" (click)="focusFirst($event)">✎</span>
                                }
                            </div>
                        </td>
                        <td>
                            <div class="cell-content">
                                <input placeholder="[common name]" [value]="record.common_name" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event)">
                                @if (showCRUD) {
                                    <span class="edit-button" (click)="focusFirst($event)">✎</span>
                                }
                            </div>
                        </td>
                        <td>
                            <div class="cell-content">
                                <input placeholder="[usage]" [value]="record.usage" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event)">
                                @if (showCRUD) {
                                    <span class="edit-button" (click)="focusFirst($event)">✎</span>
                                }
                            </div>
                        </td>
                        <td>
                            <div class="cell-content">
                                <span class="dose">
                                    <span><textarea rows="1" placeholder="[dosage]" [value]="record.dosage" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event)"></textarea></span>
                                    <span class="slash">/</span>
                                    <span><textarea rows="1" placeholder="[frequency]" [value]="record.frequency" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event)"></textarea></span>
                                </span>
                                @if (showCRUD) {
                                    <span class="edit-button" (click)="focusFirst($event)">✎</span>
                                }
                            </div>
                        </td>
                        <td class="last-cell">
                            <div class="cell-content">
                                <div>
                                    <input placeholder="[verifier]" [value]="record.verifier" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event); fillDate($event)">
                                    <small>
                                        <input placeholder="[verified on]" [value]="record.verifiedOn | date: 'mediumDate'" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event)">
                                    </small>
                                </div>
                                @if (showCRUD) {
                                    <span class="edit-button" (click)="focusFirst($event)">✎</span>
                                }
                            </div>
                            @if (showCRUD) {
                                <div class="delete-button" (click)="showPopup = true">×</div>
                            }
                        </td>
                    </tr>
                }
                @if (showCRUD) {
                    <tr>
                        <td>
                            <div class="create-button" (mousedown)="$event.preventDefault()" (click)="addRecord()">+
                            </div>
                        </td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td>
                            <span class="dose">
                                
                            </span>
                        </td>
                        <td>
                        </td>
                    </tr>
                }
            </tbody>
        </table>
        @if (showPopup) {
            <div class="overlay" (click)="showPopup = false">
                <div class="popup" (click)="$event.stopPropagation()">
                    Popup content here
                    <button (click)="showPopup = false">Close</button>
                </div>
            </div>
        }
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
        input, textarea {
            font: inherit;
            color: inherit;
            background: transparent;
            border: none;
            padding: 0;
            outline: none;
            field-sizing: content;
        }
        .last-cell {
            position: relative;
        }
        .cell-content {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.5rem;
        }
        .create-button {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 42px;
            height: 42px;
            border-radius: 50%;
            background: var(--uh-green);
            color: white;
            font-size: 42px;
            line-height: 1;
            cursor: pointer;
            margin: 0 auto;
        }
        .delete-button {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 21px;
            height: 42px;
            border-radius: 50%;
            color: red;
            font-size: 32px;
            line-height: 1;
            cursor: pointer;
            position: absolute;
            left: calc(100% + 0.75rem);
            top: 50%;
            transform: translateY(-50%);
        }
        .edit-button {
            margin-left: 4px;
            cursor: pointer;
            color: #666;
        }
        .overlay {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .popup {
            background: white;
            padding: 1.5rem;
            border-radius: 8px;
        }
        ::placeholder {
            color: #999;
        }
        small {
            display: block;
            font-size: 0.75em;
            color: #666;
        }
        .dose {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
            align-items: center;
            column-gap: 0.75rem;
            width: 18rem;
        }
        .dose textarea {
            width: 100%;
            display: block;
            resize: none;
            overflow: hidden;
        }
        .dose span:first-child {
            text-align: right;
        }
        .dose span:first-child textarea {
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
    private host = inject(ElementRef);
    private locale = inject(LOCALE_ID);
    private nextTempId = -1;
    protected showCRUD = false;
    showPopup = false;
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
            // TODO: Determine accessibility and priveleges. Show add button only if they have permission.
            // NOTE: Preferably via a separate function
            this.loadCRUD();
        });
    }
    loadCRUD() {
        // Interace method to load the CRUD buttons / UI
        // Require verification of permissions before this function
        this.showCRUD = true;
        this.cdr.markForCheck();
    }
    protected addRecord() {
        if (!this.showCRUD) return;
        this.medicationRecords.push({
            id: this.nextTempId--,
            doctor: '', prescribedOn: '', name: '', common_name: '', usage: '',
            dosage: '', frequency: '', verifier: '', verifiedOn: ''
        });
        this.cdr.detectChanges();
        setTimeout(() => {
            const rows = this.host.nativeElement.querySelectorAll('tbody tr');
            rows[this.medicationRecords.length - 1]
                ?.querySelector('input')
                ?.focus();
        });
    }
    protected focusFirst(e: Event) {
        if (!this.showCRUD) return;
        const pencil = e.currentTarget as HTMLElement;
        pencil.closest('td')?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea')?.focus();
    }
    protected selectAll(e: Event) {
        if (!this.showCRUD) return;
        const input = e.target as HTMLInputElement | HTMLTextAreaElement;
        input.dataset['previous'] = input.value;
        input.select();
        input.addEventListener('mouseup', ev => ev.preventDefault(), { once: true });
    }
    protected focusNext(e: Event) {
        if (!this.showCRUD) return;
        e.preventDefault();
        const input = e.target as HTMLInputElement | HTMLTextAreaElement;
        const table = input.closest('table')!;
        const inputs = Array.from(table.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea'));
        const next = inputs[inputs.indexOf(input) + 1];
        if (next) {
            next.focus();
        } else {
            // save the change here
            input.blur();
        }
    }
    protected restoreIfEmpty(e: Event) {
        if (!this.showCRUD) return;
        const input = e.target as HTMLInputElement | HTMLTextAreaElement;
        if (input.value.trim() === '') {
            input.value = input.dataset['previous'] ?? '';
        }
    }
    protected fillDate(e: Event){
        if (!this.showCRUD) return;
        const input = e.target as HTMLInputElement | HTMLTextAreaElement;
        const dateInput = input.closest('div')?.querySelector<HTMLInputElement>('small input');
        if (input.value.trim() === '' || !dateInput || dateInput.value) {
            return;
        }
        else{
            dateInput.value = formatDate(new Date(), 'mediumDate', this.locale);
        }
    }
    loadPatient(patientId: number) {
        this.http.get<Patient>(
            `http://localhost:3000/api/patients/${patientId}`
        ).subscribe({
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
            `http://localhost:3000/api/patients/${patientId}/prescriptions`
        ).subscribe({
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
}