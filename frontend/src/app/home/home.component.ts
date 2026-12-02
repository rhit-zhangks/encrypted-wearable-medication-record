import { Component, ChangeDetectionStrategy } from "@angular/core";
import { Router, RouterLink } from "@angular/router";

@Component({
    selector: 'app-home',
    template: `
        <div class="page">
            <h2>Welcome</h2>
            <div class="actions">
                <button class="brand-button" routerLink="/login">Log in</button>
                <button class="brand-button" routerLink="/medication_record">View medications</button>
            </div>
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink]
})
export class HomeComponent {}
