import { Component, Input, Output, EventEmitter, ElementRef, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Ingredient } from '../../models/ingredient';
import { NgIcon, provideIcons } from "@ng-icons/core";
import { bootstrapPencil, bootstrapTrash, bootstrapChevronDown } from "@ng-icons/bootstrap-icons";
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-ingredient-list-card',
  standalone: true,
  imports: [CommonModule, NgIcon, RouterLink],
  viewProviders: [provideIcons({ bootstrapPencil, bootstrapTrash, bootstrapChevronDown })],
  templateUrl: './ingredient-list-card.component.html',
  styleUrl: './ingredient-list-card.component.css'
})
export class IngredientListCardComponent implements OnDestroy {
  @Input() ingredient?: Ingredient;
  @Input() preview: boolean = false;
  @Output() delete = new EventEmitter<number>();

  // Expanded toggle for recipe to show ingredient usages
  expanded = false;
  private static currentlyOpen?: IngredientListCardComponent;

  readonly placeholder = "https://theme-assets.getbento.com/sensei/351dfcd.sensei/assets/images/catering-item-placeholder-704x520.png";

  get name(): string { return this.ingredient?.name || ''; }
  get picture(): string | undefined | null { return this.ingredient?.picture; }
  get caloriesPerUnit(): number | undefined { return this.ingredient?.kilojoulesPerUnit; }
  get unit(): string | undefined { return this.ingredient?.unitOfMeasurement; }

  toggleExpanded(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    const newState = !this.expanded;

    // Close any previously open panel across all ListCardComponent instances
    if (newState) {
      if (IngredientListCardComponent.currentlyOpen && IngredientListCardComponent.currentlyOpen !== this) {
        IngredientListCardComponent.currentlyOpen.expanded = false;
      }
      IngredientListCardComponent.currentlyOpen = this;
    } else if (IngredientListCardComponent.currentlyOpen === this) {
      IngredientListCardComponent.currentlyOpen = undefined;
    }

    this.expanded = newState;
  }

  onImgError(ev: Event) {
    const img = ev.target as HTMLImageElement;
    if (img && img.src !== location.origin + this.placeholder) {
      img.src = this.placeholder;
    }
  }

  onDeleteClick(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    const id = this.ingredient?.id;
    if (id != null) this.delete.emit(id);
  }

  constructor(private host: ElementRef<HTMLElement>) {}

  // Close when clicking outside the card/panel
  @HostListener('document:click', ['$event'])
  onDocumentClick(ev: MouseEvent) {
    if (!this.expanded) return;
    const target = ev.target as Node | null;
    const root = this.host.nativeElement;
    if (target && !root.contains(target)) {
      this.expanded = false;
      if (IngredientListCardComponent.currentlyOpen === this) {
        IngredientListCardComponent.currentlyOpen = undefined;
      }
    }
  }

  ngOnDestroy(): void {
    // Prevent stale static reference retaining this component instance after destroy
    if (IngredientListCardComponent.currentlyOpen === this) {
      IngredientListCardComponent.currentlyOpen = undefined;
    }
  }
}
