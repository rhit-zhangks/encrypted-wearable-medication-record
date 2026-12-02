import { Component, ChangeDetectionStrategy } from "@angular/core";
import { Router, RouterLink } from "@angular/router";

@Component({
    selector: 'app-home',
    template: `
        <div class="page">
            <h2>hwmr homepage</h2>
            <button class="brand-button" routerLink="/login">log in here!</button>
            <button class="brand-button" routerLink="/medication_record">see meds</button>
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink]
})
export class HomeComponent {}
