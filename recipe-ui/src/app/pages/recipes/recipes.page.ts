import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EntityListShellComponent } from '../../components/entity-list-shell/entity-list-shell.component';
import { AddEntityCardComponent } from '../../components/add-entity-card/add-entity-card.component';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapPlus } from '@ng-icons/bootstrap-icons';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe';
import { ConfirmDeleteModalComponent } from '../../components/confirm-delete-modal/confirm-delete-modal.component';
import { ToastService } from '../../services/toast.service';
import { ToastContainerComponent } from '../../components/toast-container/toast-container.component';
import { RecipeListCardComponent } from '../../components/recipe-list-card/recipe-list-card.component';

@Component({
  selector: 'app-recipes-page',
  standalone: true,
  imports: [CommonModule, EntityListShellComponent, RecipeListCardComponent, NgIcon, AddEntityCardComponent, ConfirmDeleteModalComponent, ToastContainerComponent],
  viewProviders: [provideIcons({ bootstrapPlus })],
  templateUrl: './recipes.page.html',
  styleUrl: './recipes.page.css'
})
export class RecipesPage implements OnInit {
  recipes: Recipe[] = [];
  filtered: Recipe[] = [];
  loading = true;
  error?: string;

  // Delete modal state
  isDeleteModalOpen = false;
  recipeToDelete: Recipe | null = null;

  constructor(
    private readonly recipeService: RecipeService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadRecipes();
  }

  /** Unified loader: initial load (empty term) or search filtered by name */
  loadRecipes(term: string = ''): void {
    this.loading = true;
    this.error = undefined;

    const source = term.trim()
      ? this.recipeService.searchByName(term.trim())
      : this.recipeService.getAll();

    source.subscribe({
      next: (data) => {
        this.recipes = data ?? [];
        this.filtered = data ?? [];
        this.loading = false;
      },
      error: (err) => {
        this.error = term ? 'Failed to search recipes.' : 'Failed to load recipes.';
        console.error(err);
        this.loading = false;
      }
    });
  }

  onSearch(term: string) {
    this.loadRecipes(term);
  }

  onDeleteRecipe(recipeId: number) {
    const recipe = this.recipes.find(r => r.id === recipeId);
    if (recipe) {
      this.recipeToDelete = recipe;
      this.isDeleteModalOpen = true;
    }
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.recipeToDelete = null;
  }

  confirmDelete() {
    if (!this.recipeToDelete) return;
    const recipeId = this.recipeToDelete.id;
    const recipeName = this.recipeToDelete.name;
    this.recipeService.delete(recipeId).subscribe({
      next: () => {
        this.recipes = this.recipes.filter(r => r.id !== recipeId);
        this.filtered = this.filtered.filter(r => r.id !== recipeId);
        this.toastService.show(`${recipeName} deleted successfully!`, 'success');
        this.closeDeleteModal();
      },
      error: (err: unknown) => {
        console.error('Failed to delete recipe:', err);
        this.toastService.show('Failed to delete recipe. Please try again.', 'error');
        this.closeDeleteModal();
      }
    });
  }
}
