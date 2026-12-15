import { Component, inject, ChangeDetectorRef, ElementRef, LOCALE_ID, HostListener } from "@angular/core";
import { Router } from "@angular/router";
import { AuthService } from "../auth/auth.service";
import { DatePipe, formatDate } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { ActivatedRoute } from "@angular/router";
import { firstValueFrom } from 'rxjs';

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

type PendingChange =
    | { type: 'delete'; id: number; values: MedicationRecord; index: number }
    | { type: 'update'; id: number; values: Partial<MedicationRecord> }
    | { type: 'create'; id: number; values: MedicationRecord; index: number };

@Component({
    selector: 'app-medication-records',
    standalone: true,
    imports: [DatePipe],
    template: `
        <button class="brand-button" (click)="logout()">Log Out</button>
        <div class="table-wrapper">
        <div class="header-row">
            <h2>{{ patient?.full_name || 'Medication Record' }}</h2>
            @if (canEdit) {
                <label class="switch">
                    <input type="checkbox" [checked]="showCRUD" (change)="toggleEdit()">
                    <span class="slider"></span>
                    Edit
                </label>
            }
            @if (showCRUD) {
                <div class="header-buttons">
                    <button (click)="undo()" [disabled]="!pendingChanges.length">Undo</button>
                    <button (click)="redo()" [disabled]="!redoStack.length">Redo</button>
                    <button (click)="saveAll()">Save All</button>
                </div>
            }
        </div>
        @if (statusMessage) {
            <p>{{ statusMessage }}</p>
        }
        @if (failedChanges.length) {
            <p>Some changes could not be saved:</p>
            <pre>{{ failedChanges.join('\\n') }}</pre>
        }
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
                                    <input placeholder="[doctor]" [value]="record.doctor" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event); fillDate(record, 'prescribedOn', $event); commit(record, 'doctor', $event)">
                                    <small>
                                        <input placeholder="[prescribed on]" [value]="record.prescribedOn | date: 'mediumDate'" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event)">
                                    </small>
                                </div>
                                <span class="edit-button" [style.visibility]="showCRUD ? 'visible' : 'hidden'" (click)="focusFirst($event)">✎</span>
                            </div>
                        </td>
                        <td>
                            <div class="cell-content">
                                <input placeholder="[name]" [value]="record.name" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event); commit(record, 'name', $event)">
                                <span class="edit-button" [style.visibility]="showCRUD ? 'visible' : 'hidden'" (click)="focusFirst($event)">✎</span>
                            </div>
                        </td>
                        <td>
                            <div class="cell-content">
                                <input placeholder="[common name]" [value]="record.common_name" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event); commit(record, 'common_name', $event)">
                                <span class="edit-button" [style.visibility]="showCRUD ? 'visible' : 'hidden'" (click)="focusFirst($event)">✎</span>
                            </div>
                        </td>
                        <td>
                            <div class="cell-content">
                                <input placeholder="[usage]" [value]="record.usage" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event); commit(record, 'usage', $event)">
                                <span class="edit-button" [style.visibility]="showCRUD ? 'visible' : 'hidden'" (click)="focusFirst($event)">✎</span>
                            </div>
                        </td>
                        <td>
                            <div class="cell-content">
                                <span class="dose">
                                    <span><textarea rows="1" placeholder="[dosage]" [value]="record.dosage" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event); commit(record, 'dosage', $event)"></textarea></span>
                                    <span class="slash">/</span>
                                    <span><textarea rows="1" placeholder="[frequency]" [value]="record.frequency" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event); commit(record, 'frequency', $event)"></textarea></span>
                                </span>
                                <span class="edit-button" [style.visibility]="showCRUD ? 'visible' : 'hidden'" (click)="focusFirst($event)">✎</span>
                            </div>
                        </td>
                        <td class="last-cell">
                            <div class="cell-content">
                                <div>
                                    <input placeholder="[verifier]" [value]="record.verifier" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event); fillDate(record, 'verifiedOn', $event); commit(record, 'verifier', $event)">
                                    <small class="verified-date" [class.stale]="isStale(record.verifiedOn)">
                                        <input placeholder="[verified on]" [value]="record.verifiedOn | date: 'mediumDate'" [readonly]="!showCRUD" (focus)="selectAll($event)" (keydown.enter)="focusNext($event)" (blur)="restoreIfEmpty($event)">
                                        @if (isStale(record.verifiedOn)) {
                                            <span>⚠</span>
                                        }
                                    </small>
                                </div>
                                <span class="edit-button" [style.visibility]="showCRUD ? 'visible' : 'hidden'" (click)="focusFirst($event)">✎</span>
                            </div>
                            @if (showCRUD) {
                                <div class="delete-button" (click)="deleteRecord(record)">×</div>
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
        </div>
        <!-- DEBUG: remove once the review screen exists -->
        @if (showPopup) {
            <div class="overlay" (click)="showPopup = false">
                <div class="popup" (click)="$event.stopPropagation()">
                    <pre>{{ changesJson }}</pre>
                    <button (click)="confirmSave()">Save</button>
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
        .table-wrapper {
            width: fit-content;
        }
        h2 {
            margin: 0;
        }
        .header-row {
            display: grid;
            grid-template-columns: auto 1fr auto;
            align-items: center;
            position: relative;
        }
        .switch {
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            display: flex;
            align-items: center;
            gap: 0.5rem;
            cursor: pointer;
        }
        .switch input {
            position: absolute;
            opacity: 0;
            width: 0;
            height: 0;
        }
        .slider {
            position: relative;
            width: 40px;
            height: 22px;
            border-radius: 11px;
            background: #ccc;
            transition: background 0.2s;
        }
        .slider::after {
            content: '';
            position: absolute;
            top: 2px;
            left: 2px;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: white;
            transition: transform 0.2s;
        }
        .switch input:checked + .slider {
            background: var(--uh-green);
        }
        .switch input:checked + .slider::after {
            transform: translateX(18px);
        }
        .header-buttons {
            grid-column: 3;
            justify-self: end;
            display: flex;
            gap: 0.5rem;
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
        .verified-date {
            display: flex;
            align-items: center;
            gap: 0.25rem;
        }
        .verified-date.stale {
            color: #e6a700;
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
    private router = inject(Router);
    private authService = inject(AuthService);
    private host = inject(ElementRef);
    private locale = inject(LOCALE_ID);
    private nextTempId = -1;
    protected showCRUD = false;
    protected canEdit = false;
    showPopup = false;
    pendingChanges: PendingChange[] = [];
    redoStack: PendingChange[] = [];
    private originalRecords: MedicationRecord[] = [];
    protected changesJson = '';
    private saveData: { deletes: number[]; creates: ({ tempId: number } & Record<string, string | number>)[]; updates: ({ id: number } & Record<string, string | number>)[] } = { deletes: [], creates: [], updates: [] };
    protected failedChanges: string[] = [];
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
        this.canEdit = true;
        this.cdr.markForCheck();
    }
    @HostListener('window:beforeunload', ['$event'])
    protected warnUnsaved(e: BeforeUnloadEvent) {
        if (this.pendingChanges.length) {
            e.preventDefault();
        }
    }
    protected toggleEdit() {
        this.showCRUD = !this.showCRUD;
    }
    protected addRecord() {
        if (!this.showCRUD) return;
        const record: MedicationRecord = {
            id: this.nextTempId--,
            doctor: '', prescribedOn: '', name: '', common_name: '', usage: '',
            dosage: '', frequency: '', verifier: '', verifiedOn: ''
        };
        this.pendingChanges.push({ type: 'delete', id: record.id, values: record, index: this.medicationRecords.length });
        this.redoStack = [];
        this.medicationRecords.push(record);
        this.cdr.detectChanges();
        setTimeout(() => {
            const rows = this.host.nativeElement.querySelectorAll('tbody tr');
            rows[this.medicationRecords.length - 1]
                ?.querySelector('input')
                ?.focus();
        });
    }
    protected deleteRecord(record: MedicationRecord) {
        if (!this.showCRUD) return;
        const index = this.medicationRecords.indexOf(record);
        this.medicationRecords.splice(index, 1);
        this.pendingChanges.push({ type: 'create', id: record.id, values: record, index });
        this.redoStack = [];
    }
    protected undo() {
        if (!this.showCRUD) return;
        // pop from pendingChanges
        // push the inverse change to redoStack
        this.popApplyAndPushInverse(this.pendingChanges, this.redoStack);
    }
    protected redo() {
        if (!this.showCRUD) return;
        // pop from redoStack
        // push the inverse change to pendingChanges
        this.popApplyAndPushInverse(this.redoStack, this.pendingChanges);
    }
    private popApplyAndPushInverse(from: PendingChange[], to: PendingChange[]) {
        const change = from.pop();
        if (!change) return;
        switch (change.type) {
            case 'delete':
                this.medicationRecords.splice(change.index, 1);
                to.push({ type: 'create', id: change.id, values: change.values, index: change.index });
                break;
            case 'create':
                this.medicationRecords.splice(change.index, 0, change.values);
                to.push({ type: 'delete', id: change.id, values: change.values, index: change.index });
                break;
            case 'update': {
                const record = this.medicationRecords.find(r => r.id === change.id)!;
                const inverse = Object.fromEntries(
                    Object.keys(change.values).map(k => [k, record[k as keyof MedicationRecord]])
                ) as Partial<MedicationRecord>;
                Object.assign(record, change.values);
                to.push({ type: 'update', id: change.id, values: inverse });
                break;
            }
        }
        this.cdr.markForCheck();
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
    protected commit(record: MedicationRecord, key: Exclude<keyof MedicationRecord, 'id'>, e: Event) {
        if (!this.showCRUD) return;
        const input = e.target as HTMLInputElement | HTMLTextAreaElement;
        // If there is no edit made, return
        if (input.value === record[key]) return;
        // Otherwise, a change was made to a field
        this.pendingChanges.push({ type: 'update', id: record.id, values: { [key]: record[key] } as Partial<MedicationRecord> });
        this.redoStack = [];
        record[key] = input.value;
    }
    protected saveAll() {
        const deletes = this.originalRecords
            .filter(o => !this.medicationRecords.some(r => r.id === o.id))
            .map(o => o.id);
        const creates = this.medicationRecords
            .filter(r => r.id < 0)
            .map(r => ({ tempId: r.id, ...this.toApi(r), isPrescription: 1 }));
        const updates = this.medicationRecords
            .filter(r => r.id > 0)
            .flatMap(r => {
                const original = this.originalRecords.find(o => o.id === r.id);
                if (!original) return [];
                const changed: Partial<MedicationRecord> = {};
                for (const key of Object.keys(original) as (keyof MedicationRecord)[]) {
                    if (key !== 'id' && r[key] !== original[key]) {
                        Object.assign(changed, { [key]: r[key] });
                    }
                }
                const fields = this.toApi(changed);
                return Object.keys(fields).length ? [{ id: r.id, ...fields }] : [];
            });
        this.saveData = { deletes, creates, updates };
        this.changesJson = JSON.stringify({ deletes, creates, updates }, null, 2);
        this.showPopup = true;
    }
    protected async confirmSave() {
        const patientId = this.patient?.patient_id;
        if (!patientId) return;
        const base = `http://localhost:3000/api/patients/${patientId}/prescriptions`;
        const options = { withCredentials: true };
        const failed: string[] = [];
        for (const id of this.saveData.deletes) {
            try {
                await firstValueFrom(this.http.delete(`${base}/${id}`, options));
                this.originalRecords = this.originalRecords.filter(o => o.id !== id);
            } catch {
                failed.push(JSON.stringify({ delete: id }));
            }
        }
        for (const update of this.saveData.updates) {
            const { id, ...fields } = update;
            try {
                await firstValueFrom(this.http.patch(`${base}/${id}`, fields, options));
                const record = this.medicationRecords.find(r => r.id === id);
                const index = this.originalRecords.findIndex(o => o.id === id);
                if (record && index >= 0) this.originalRecords[index] = { ...record };
            } catch {
                failed.push(JSON.stringify(update));
            }
        }
        for (const create of this.saveData.creates) {
            const { tempId, ...fields } = create;
            try {
                const response = await firstValueFrom(
                    this.http.post<{ prescription_id: number }>(base, fields, options)
                );
                const record = this.medicationRecords.find(r => r.id === tempId);
                if (record) {
                    record.id = response.prescription_id;
                    this.originalRecords.push({ ...record });
                }
            } catch {
                failed.push(JSON.stringify(create));
            }
        }
        this.pendingChanges = [];
        this.redoStack = [];
        this.failedChanges = failed;
        this.statusMessage = failed.length ? '' : 'All changes saved.';
        this.showPopup = false;
        this.cdr.markForCheck();
    }
    private toApi(values: Partial<MedicationRecord>) {
        const out: Record<string, string> = {};
        if (values.doctor !== undefined) out['prescribing_doctor'] = values.doctor;
        if (values.prescribedOn !== undefined) out['prescription_date'] = values.prescribedOn;
        if (values.name !== undefined) out['prescription_name'] = values.name;
        if (values.common_name !== undefined) out['common_name'] = values.common_name;
        if (values.usage !== undefined) out['usage'] = values.usage;
        if (values.frequency !== undefined) out['frequency'] = values.frequency;
        if (values.dosage !== undefined) {
            const [amount, ...unit] = values.dosage.split(' ');
            out['dosage_amount'] = amount;
            out['dosage_unit'] = unit.join(' ');
        }
        return out;
    }
    protected isStale(date: string) {
        if (!date) return false;
        return (Date.now() - new Date(date).getTime()) / 86400000 >= 30;
    }
    protected fillDate(record: MedicationRecord, key: 'prescribedOn' | 'verifiedOn', e: Event){
        if (!this.showCRUD) return;
        const input = e.target as HTMLInputElement | HTMLTextAreaElement;
        const dateInput = input.closest('div')?.querySelector<HTMLInputElement>('small input');
        if (input.value.trim() === '' || !dateInput || dateInput.value) {
            return;
        }
        else{
            record[key] = formatDate(new Date(), 'yyyy-MM-dd', this.locale);
            dateInput.value = formatDate(new Date(), 'mediumDate', this.locale);
        }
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
                    dosage: `${p.dosage_amount} ${p.dosage_unit}`,
                    frequency: p.frequency,
                    verifier: p.last_verifier,
                    verifiedOn: p.verification_date
                }));
                this.originalRecords = this.medicationRecords.map(r => ({ ...r }));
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