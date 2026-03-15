import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormArray } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapPlus, bootstrapX, bootstrapSearch } from '@ng-icons/bootstrap-icons';
import { Ingredient } from '../../models/ingredient';
import { Recipe, RecipeIngredient } from '../../models/recipe';
import { IngredientService } from '../../services/ingredient.service';
import { RecipeService } from '../../services/recipe.service';
import { ModalComponent, ModalButton } from '../../components/modal/modal.component';
import { Subject } from 'rxjs';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-recipe-add-edit-shell',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, ModalComponent, NgIcon],
  viewProviders: [provideIcons({ bootstrapPlus, bootstrapX, bootstrapSearch })],
  templateUrl: './recipe-add-edit-shell.page.html',
  styleUrl: './recipe-add-edit-shell.page.css'
})
export class RecipeAddEditShellPage implements OnDestroy {
  private fb = inject(FormBuilder);
  private ingredientService = inject(IngredientService);
  private recipeService = inject(RecipeService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = true;
  error?: string;
  isEditMode = false;
  currentRecipeId?: number;

  // search
  searchTerm = '';
  searching = false;
  searchResults: Ingredient[] = [];
  @ViewChild('ingredientSearchInput') ingredientSearchInput?: ElementRef<HTMLInputElement>;

  // form
  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    picture: [''],
    instructions: ['', [Validators.required]],
    ingredients: this.fb.array([])
  });

  get ingredientsControls(): FormArray {
    return this.form.get('ingredients') as FormArray;
  }

  // preview
  placeholder = 'https://theme-assets.getbento.com/sensei/351dfcd.sensei/assets/images/catering-item-placeholder-704x520.png';
  previewRecipe?: Recipe;

  // modals
  isCancelModalOpen = false;
  isConfirmModalOpen = false;
  private pendingNavDecision?: any;

  cancelModalButtons: ModalButton[] = [
    { label: 'Cancel', variant: 'cancel', action: () => this.closeCancelModal() },
    { label: 'Discard Changes', variant: 'danger', action: () => this.confirmDiscard() }
  ];
  confirmModalButtons: ModalButton[] = [
    { label: 'Back', variant: 'cancel', action: () => this.closeConfirmModal() },
    { label: 'Confirm', variant: 'save', action: () => this.confirmSave() }
  ];

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    // Restore draft if present
    const draft = this.recipeService.getDraftRecipe();
    if (draft) {
      if (draft.id !== undefined) {
        this.isEditMode = true;
        this.currentRecipeId = draft.id;
      }
      this.form.patchValue({
        name: draft.name,
        picture: draft.picture,
        instructions: draft.instructions
      });
      (this.form.get('ingredients') as FormArray).clear();
      draft.ingredients?.forEach(ri => this.addIngredientControl(ri));
      this.recipeService.clearDraftRecipe();
      this.finishInitialLoad();
    }
    else if (idParam) {
      const id = Number(idParam);
      if (!Number.isNaN(id) && id > 0) {
        this.isEditMode = true;
        this.currentRecipeId = id;
        this.loadRecipe(id);
      }
    }
    if (!this.isEditMode && !draft) {
      this.finishInitialLoad();
    }

    // Check if returning from add ingredient page
    this.route.queryParamMap.subscribe(params => {
      const newIngredientId = params.get('newIngredientId');
      if (newIngredientId) {
        const id = Number(newIngredientId);
        if (!Number.isNaN(id)) {
          this.loadAndAddIngredient(id);
          // Clean up the URL
          this.router.navigate([], {
            relativeTo: this.route,
            queryParams: {},
            replaceUrl: true
          });
        }
      }
    });
  }

  private loadRecipe(id: number) {
    this.recipeService.getById(id).subscribe({
      next: recipe => {
        this.form.patchValue({
          name: recipe.name,
          picture: recipe.picture || '',
          instructions: recipe.instructions
        });
        recipe.ingredients.forEach(ri => this.addIngredientControl(ri));
        this.form.markAsPristine();
        this.finishInitialLoad(recipe);
      },
      error: err => {
        this.error = 'Failed to load recipe';
        console.error(err);
        this.finishInitialLoad();
      }
    });
  }

  private finishInitialLoad(recipe?: Recipe) {
    this.buildPreview(recipe);
    this.form.valueChanges.subscribe(() => this.buildPreview());
    this.loading = false;
  }

  private buildPreview(existing?: Recipe) {
    const v = this.form.value;
    const ingredients: RecipeIngredient[] = this.ingredientsControls.controls.map(ctrl => {
      const cVal: any = ctrl.value;
      return {
        id: cVal.id || 0,
        name: cVal.name || 'Ingredient',
        quantity: Number(cVal.quantity || 0),
        unitOfMeasurement: cVal.unitOfMeasurement || ''
      };
    });
    const lines = (v.instructions || '').split(/\r?\n/).filter(l => l.trim().length > 0);
    this.previewRecipe = {
      id: existing?.id || 0,
      name: v.name || 'Recipe Name',
      picture: v.picture || undefined,
      instructions: lines.join('\n'),
      ingredients
    };
  }

  // Utility for templates: split instructions into non-empty trimmed lines
  splitLines(text?: string | null): string[] {
    if (!text) return [];
    return text
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(l => l.length > 0);
  }

  private createIngredientGroup(data?: Partial<Ingredient & { quantity: number }>) {
    return this.fb.group({
      id: [data?.id || null],
      name: [data?.name || ''],
      quantity: [data?.quantity || 0, [Validators.min(0)]],
      unitOfMeasurement: [data?.unitOfMeasurement || ''],
      picture: [data?.picture || null],
      kilojoulesPerUnit: [data?.kilojoulesPerUnit || 0]
    });
  }

  addIngredientControl(data?: Partial<Ingredient & { quantity: number }>) {
    (this.ingredientsControls as FormArray).push(this.createIngredientGroup(data));
  }

  navigateToAddIngredient() {
    // Save draft before navigating
        const recipeDraft: any = {
          name: this.form.value.name ?? '',
          picture: this.form.value.picture ?? '',
          instructions: this.form.value.instructions ?? '',
          ingredients: this.ingredientsControls.controls.map(ctrl => ({
            id: ctrl.value.id || 0,
            name: ctrl.value.name ?? '',
            quantity: Number(ctrl.value.quantity || 0),
            unitOfMeasurement: ctrl.value.unitOfMeasurement ?? '',
            picture: ctrl.value.picture ?? '',
            kilojoulesPerUnit: ctrl.value.kilojoulesPerUnit ?? 0
          }))
        };
        if (this.isEditMode && this.currentRecipeId) {
          recipeDraft.id = this.currentRecipeId;
        }
    this.recipeService.setDraftRecipe(recipeDraft);
    this.recipeService.setBypassUnsavedGuard(true);
    const returnUrl = this.router.url.split('?')[0];
    this.router.navigate(['/ingredients/add'], {
      queryParams: { returnUrl }
    });
  }

  removeIngredient(index: number) {
    (this.ingredientsControls as FormArray).removeAt(index);
  }

  onSearchIngredients(term: string) {
    this.searchTerm = term;
    if (!term.trim()) {
      this.searchResults = [];
      return;
    }
    this.searching = true;
    this.ingredientService.searchIngredients(term).subscribe({
      next: (results: Ingredient[]) => {
        this.searchResults = results || [];
        this.searching = false;
      },
      error: (err: unknown) => {
        console.error(err);
        this.searching = false;
      }
    });
  }

  selectSearchResult(ing: Ingredient) {
    this.addIngredientControl({
      id: ing.id,
      name: ing.name,
      unitOfMeasurement: ing.unitOfMeasurement,
      picture: ing.picture,
      kilojoulesPerUnit: ing.kilojoulesPerUnit,
      quantity: 1
    });
    this.searchResults = [];
    this.searchTerm = '';
    this.ingredientSearchInput?.nativeElement.focus();
  }

  private loadAndAddIngredient(id: number) {
    this.ingredientService.getIngredientById(id).subscribe({
      next: ing => {
        if (ing) {
          this.addIngredientControl({
            id: ing.id,
            name: ing.name,
            unitOfMeasurement: ing.unitOfMeasurement,
            picture: ing.picture,
            kilojoulesPerUnit: ing.kilojoulesPerUnit,
            quantity: 1
          });
        }
      },
      error: err => console.error('Failed to load ingredient:', err)
    });
  }

  hasUnsavedChanges(): boolean { return this.form.dirty; }
  
  onCancel() { if (this.hasUnsavedChanges()) this.isCancelModalOpen = true; else this.navigateBack(); }
  
  closeCancelModal() { this.isCancelModalOpen = false; if (this.pendingNavDecision) { this.pendingNavDecision.next(false); this.pendingNavDecision.complete(); this.pendingNavDecision = undefined; } }
  
  confirmDiscard() { this.isCancelModalOpen = false; if (this.pendingNavDecision) { this.pendingNavDecision.next(true); this.pendingNavDecision.complete(); this.pendingNavDecision = undefined; return; } this.navigateBack(); }
  
  requestDiscardConfirmationForNav() { this.isCancelModalOpen = true; const subj = new Subject<boolean>(); this.pendingNavDecision = subj; return subj.asObservable(); }
  
  navigateBack() { this.router.navigate(['/recipes']); }

  onSaveClick() { if (this.form.invalid) return; this.buildPreview(); this.isConfirmModalOpen = true; }

  closeConfirmModal() { this.isConfirmModalOpen = false; }

  confirmSave() {
    this.closeConfirmModal();
    this.recipeService.clearDraftRecipe();
    const recipeData = {
      name: this.form.value.name ?? '',
      picture: this.form.value.picture ?? '',
      instructions: this.form.value.instructions ?? '',
      ingredients: this.ingredientsControls.controls.map(ctrl => ({
        id: ctrl.value.id || 0,
        name: ctrl.value.name ?? '',
        quantity: Number(ctrl.value.quantity || 0),
        unitOfMeasurement: ctrl.value.unitOfMeasurement ?? ''
      }))
    };

    if (this.isEditMode && this.currentRecipeId) {
      this.recipeService.update(this.currentRecipeId, recipeData).subscribe({
        next: () => {
          this.toast.show('Recipe updated!', 'success');
          this.form.markAsPristine();
          this.navigateBack();
        },
        error: () => {
          this.toast.show('Failed to update recipe', 'error');
        }
      });
    } else {
      this.recipeService.create(recipeData).subscribe({
        next: () => {
          this.toast.show('Recipe created!', 'success');
          this.form.markAsPristine();
          this.navigateBack();
        },
        error: () => {
          this.toast.show('Failed to create recipe', 'error');
        }
      });
    }
  }

  ngOnDestroy() {
    // Only preserve draft if navigating to ingredient add page
    const nextUrl = this.router.url;
    if (!nextUrl.startsWith('/ingredients/add')) {
      this.recipeService.clearDraftRecipe();
    }
  }
}
