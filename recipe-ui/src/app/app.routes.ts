import { Routes } from '@angular/router';
import { pendingChangesGuard } from './guards/pending-changes.guard';

export const routes: Routes = [
	{ path: '', pathMatch: 'full', redirectTo: 'home' },
	{
		path: 'home',
		loadComponent: () =>
			import('./pages/home/home.page').then((m) => m.HomePage)
	},
	{
		path: 'ingredients',
		loadComponent: () =>
			import('./pages/ingredients/ingredients.page').then((m) => m.IngredientsPage)
	},
		{
			path: 'ingredients/add',
			loadComponent: () =>
				import('./pages/ingredient-add-edit-shell/ingredient-add-edit-shell.page').then(m => m.IngredientAddEditShellPage),
			canDeactivate: [pendingChangesGuard]
		},
		{
			path: 'ingredients/:id/edit',
			loadComponent: () =>
				import('./pages/ingredient-add-edit-shell/ingredient-add-edit-shell.page').then(m => m.IngredientAddEditShellPage),
			canDeactivate: [pendingChangesGuard]
		},
	{
		path: 'recipes/add',
		loadComponent: () =>
			import('./pages/recipe-add-edit-shell/recipe-add-edit-shell.page').then(m => m.RecipeAddEditShellPage),
		canDeactivate: [pendingChangesGuard]
	},
	{
		path: 'recipes/:id/edit',
		loadComponent: () =>
			import('./pages/recipe-add-edit-shell/recipe-add-edit-shell.page').then(m => m.RecipeAddEditShellPage),
		canDeactivate: [pendingChangesGuard]
	},
	{
		path: 'recipes/:id',
		loadComponent: () =>
			import('./pages/recipe-detail/recipe-detail.page').then((m) => m.RecipeDetailPage)
	},
	{
		path: 'recipes',
		loadComponent: () =>
			import('./pages/recipes/recipes.page').then((m) => m.RecipesPage)
	}
];
