import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Recipe } from '../../models/recipe';
import { RecipeListCardComponent } from '../recipe-list-card/recipe-list-card.component';

@Component({
  selector: 'app-recipe-carousel',
  standalone: true,
  imports: [CommonModule, RecipeListCardComponent],
  templateUrl: './recipe-carousel.component.html',
  styleUrl: './recipe-carousel.component.css'
})
export class RecipeCarouselComponent {
  @Input() recipes: Recipe[] = [];
  @Output() recipeSelected = new EventEmitter<number>();

  carouselStart = 0;
  @Input() carouselVisible: number = 3;

  get isPrevDisabled() {
    return this.carouselStart <= 0;
  }

  get isNextDisabled() {
    return this.carouselStart + this.carouselVisible >= this.recipes.length;
  }

  get visibleRecipes() {
    return this.recipes.slice(this.carouselStart, this.carouselStart + this.carouselVisible);
  }

  prev() {
    if (!this.isPrevDisabled) {
      this.carouselStart--;
    }
  }

  next() {
    if (!this.isNextDisabled) {
      this.carouselStart++;
    }
  }

  selectRecipe(id: number) {
    this.recipeSelected.emit(id);
  }
}
