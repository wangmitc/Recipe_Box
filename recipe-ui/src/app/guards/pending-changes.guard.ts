import { CanDeactivateFn } from '@angular/router';
import { IngredientAddEditShellPage } from '../pages/ingredient-add-edit-shell/ingredient-add-edit-shell.page';
import { RecipeAddEditShellPage } from '../pages/recipe-add-edit-shell/recipe-add-edit-shell.page';

// Prevent routing away if form has unsaved changes, using the component's modal to confirm
import { RecipeService } from '../services/recipe.service';

export const pendingChangesGuard: CanDeactivateFn<IngredientAddEditShellPage | RecipeAddEditShellPage> = (component, nextState) => {
  const recipeService = (component as any).recipeService as RecipeService | undefined;
  if (recipeService && recipeService.getBypassUnsavedGuard()) {
    recipeService.setBypassUnsavedGuard(false);
    return true;
  }
  let nextUrl = '';
  if (nextState && nextState.url) {
    nextUrl = '/' + nextState.url.map(seg => seg.path).join('/');
  }
  if (!component.hasUnsavedChanges(nextUrl)) {
    return true;
  }
  return component.requestDiscardConfirmationForNav();
};
