import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-recipe-edit-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './recipe-edit.page.html',
  styleUrl: './recipe-edit.page.css'
})
export class RecipeEditPage {
  // Placeholder edit page. Future implementation: form similar to ingredient add/edit.
}
