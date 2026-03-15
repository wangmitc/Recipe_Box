import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapPlus } from '@ng-icons/bootstrap-icons';

@Component({
  selector: 'app-add-entity-card',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, NgIcon],
  viewProviders: [provideIcons({ bootstrapPlus })],
  templateUrl: './add-entity-card.component.html',
  styleUrl: './add-entity-card.component.css'
})
export class AddEntityCardComponent {
  @Input({ required: true }) label!: string; // e.g. 'Ingredient', 'Recipe'
  @Input({ required: true }) link!: string | any[]; // routerLink value
}
