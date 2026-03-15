import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Ingredient } from '../../models/ingredient';
import { IngredientUsage } from '../../models/ingredient-usage';
import { IngredientListCardComponent } from '../../components/ingredient-list-card/ingredient-list-card.component';
import { AddEntityCardComponent } from '../../components/add-entity-card/add-entity-card.component';
import { NgIcon, provideIcons } from "@ng-icons/core";
import { bootstrapSearch, bootstrapPlus } from "@ng-icons/bootstrap-icons";
import { IngredientService } from '../../services/ingredient.service';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { EntityListShellComponent } from '../../components/entity-list-shell/entity-list-shell.component';
import { ConfirmDeleteModalComponent } from '../../components/confirm-delete-modal/confirm-delete-modal.component';
import { ToastService } from '../../services/toast.service';
import { ModalComponent } from '../../components/modal/modal.component';

@Component({
  selector: 'app-ingredients-page',
  standalone: true,
  imports: [
    CommonModule,
    IngredientListCardComponent,
    NgIcon,
    RouterLink,
    RouterLinkActive,
    ConfirmDeleteModalComponent,
    EntityListShellComponent,
    AddEntityCardComponent,
    ModalComponent
  ],
  viewProviders: [provideIcons({ bootstrapSearch, bootstrapPlus })],
  templateUrl: './ingredients.page.html',
  styleUrl: './ingredients.page.css'
})
export class IngredientsPage {
  private _ingredients: Ingredient[] = [];
  private ingredientService = inject(IngredientService);
  private toastService = inject(ToastService);
  // Local placeholder to use when picture is missing or fails to load
  readonly placeholder = "https://theme-assets.getbento.com/sensei/351dfcd.sensei/assets/images/catering-item-placeholder-704x520.png";
  loading = false;
  searchText: string = '';

  // Delete modal state
  isDeleteModalOpen = false;
  ingredientToDelete: Ingredient | null = null;

  // Recipe usage modal state
  isRecipeUsageModalOpen = false;
  recipesUsingIngredient: IngredientUsage[] = [];
  recipeUsageModalButtons = [
    {
      label: 'Close',
      variant: 'primary' as const,
      action: () => this.closeRecipeUsageModal()
    }
  ];


  get ingredients() {
    return this._ingredients;
  }

  addIngredient(ingredient: Ingredient) {
    this._ingredients.push(ingredient);
  }

  ngOnInit() {
    this.loadIngredients();
  }

  onSearch(searchText: string) {
    this.searchText = searchText;
    this.loadIngredients();
  }

  onDeleteIngredient(ingredientId: number) {
    const ingredient = this._ingredients.find(i => i.id === ingredientId);
    
    if (ingredient) {
      this.ingredientToDelete = ingredient;
      
      // Check if ingredient is used in any recipes
      this.ingredientService.getRecipesUsingIngredient(ingredientId).subscribe({
        next: (recipes) => {
          if (recipes.length > 0) {
            // Ingredient is used in recipes - show warning modal
            this.recipesUsingIngredient = recipes;
            this.isRecipeUsageModalOpen = true;
          } else {
            // Ingredient is not used - show normal delete confirmation
            this.isDeleteModalOpen = true;
          }
        },
        error: (err) => {
          console.error('Failed to check recipe usage:', err);
          this.toastService.show('Failed to check if ingredient is in use. Please try again.', 'error');
          this.ingredientToDelete = null;
        }
      });
    }
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.ingredientToDelete = null;
  }

  closeRecipeUsageModal() {
    this.isRecipeUsageModalOpen = false;
    this.ingredientToDelete = null;
    this.recipesUsingIngredient = [];
  }

  confirmDelete() {
    if (!this.ingredientToDelete) return;

    const ingredientId = this.ingredientToDelete.id;
    const ingredientName = this.ingredientToDelete.name;

    this.ingredientService.deleteIngredient(ingredientId).subscribe({
      next: () => {
        this._ingredients = this._ingredients.filter(i => i.id !== ingredientId);
        this.toastService.show(`${ingredientName} deleted successfully!`, 'success');
        this.closeDeleteModal();
      },
      error: (err: unknown) => {
        console.error('Failed to delete ingredient:', err);
        this.toastService.show('Failed to delete ingredient. Please try again.', 'error');
        this.closeDeleteModal();
      }
    });
  }

  private loadIngredients() {
    this.loading = true;

    const trimmedSearch = this.searchText.trim();
    const source = trimmedSearch !== ''
      ? this.ingredientService.searchIngredients(trimmedSearch)
      : this.ingredientService.getIngredients();

    source.subscribe({
      next: (ingredients) => {
        this._ingredients = ingredients;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading ingredients:', error);
        this.loading = false;
      }
    });
  }
}
