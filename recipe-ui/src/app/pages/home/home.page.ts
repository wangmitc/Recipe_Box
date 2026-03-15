import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe';
import { RecipeCarouselComponent } from '../../components/recipe-carousel/recipe-carousel.component';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RecipeCarouselComponent, RouterLink],
  templateUrl: './home.page.html',
  styleUrl: './home.page.css'
})
export class HomePage {
  recipes: Recipe[] = [];
  private toastService = inject(ToastService) 
  constructor(private recipeService: RecipeService, private router: Router) {
    this.loadRecipes();
  }

  loadRecipes() {
    this.recipeService.getAll().subscribe({
      next: (data) => {
        this.recipes = data ?? [];
      },
      error: (err) => {
        console.error('Failed to load recipes', err);
        this.toastService.show('Failed to load recipes. Please try again.', 'error');
      }
    });
  }

  onRecipeSelected(id: number) {
    this.router.navigate(['/recipes', id]);
  }
}
