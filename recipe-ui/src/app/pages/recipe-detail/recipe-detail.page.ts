import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecipeService } from '../../services/recipe.service';
import { Recipe, RecipeIngredient } from '../../models/recipe';
import { Ingredient } from '../../models/ingredient';
import { IngredientService } from '../../services/ingredient.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapPencil, bootstrapTrash } from '@ng-icons/bootstrap-icons';
import { ConfirmDeleteModalComponent } from '../../components/confirm-delete-modal/confirm-delete-modal.component';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-recipe-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, NgIcon, ConfirmDeleteModalComponent],
  viewProviders: [provideIcons({ bootstrapPencil, bootstrapTrash })],
  templateUrl: './recipe-detail.page.html',
  styleUrl: './recipe-detail.page.css'
})
export class RecipeDetailPage implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(RecipeService);
  private router = inject(Router);
  private toast = inject(ToastService);

  id = Number(this.route.snapshot.paramMap.get('id'));
  loading = true;
  error?: string;
  recipe?: Recipe;
  instructionsLines: string[] = [];
  fullIngredients: Array<RecipeIngredient & Partial<Ingredient>> = [];
  readonly placeholder = "https://theme-assets.getbento.com/sensei/351dfcd.sensei/assets/images/catering-item-placeholder-704x520.png";

  // Delete modal state
  isDeleteModalOpen = false;

  ngOnInit() {
    if (!this.id || Number.isNaN(this.id)) {
      this.error = 'Invalid recipe id';
      this.loading = false;
      return;
    }
    this.service.getById(this.id).subscribe({
      next: (r) => {
        this.recipe = r;
        this.instructionsLines = this.splitInstructions(r.instructions);
        this.fullIngredients = r.ingredients;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load recipe', err);
        this.error = 'Failed to load recipe.';
        this.loading = false;
      }
    });
  }

  splitInstructions(instructions: string): string[] {
    if (!instructions) return [];
    // Split by newline; trim and remove empty lines.
    return instructions
      .split(/\r?\n/) // handle Windows line endings
      .map(l => l.trim())
      .filter(l => !!l);
  }

  openDeleteModal() { this.isDeleteModalOpen = true; }
  closeDeleteModal() { this.isDeleteModalOpen = false; }
  confirmDelete() {
    if (!this.recipe) return;
    this.service.delete(this.recipe.id).subscribe({
      next: () => {
        this.toast.show('Recipe deleted', 'success');
        this.router.navigate(['/recipes']);
      },
      error: (err) => {
        console.error('Delete failed', err);
        this.toast.show('Failed to delete recipe', 'error');
      }
    });
  }

  navigateToEdit() {
    if (this.recipe) {
      this.router.navigate(['/recipes', this.recipe.id, 'edit']);
    }
  }
}
