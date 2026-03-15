import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy } from '@angular/core';
import { RecipeService } from '../../services/recipe.service';
import { Observable, Subject, Subscription } from 'rxjs';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UnitOfMeasurement } from '../../models/unit-of-measurement';
import { Ingredient } from '../../models/ingredient';
import { UnitOfMeasurementService } from '../../services/unit-of-measurement.service';
import { ModalComponent, ModalButton } from '../../components/modal/modal.component';
import { IngredientService } from '../../services/ingredient.service';
import { ToastService } from '../../services/toast.service';
import { IngredientListCardComponent } from '../../components/ingredient-list-card/ingredient-list-card.component';


@Component({
  selector: 'app-add-edit-shell',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, IngredientListCardComponent, ModalComponent],
  templateUrl: './ingredient-add-edit-shell.page.html',
  styleUrls: ['./ingredient-add-edit-shell.page.css']
})
export class IngredientAddEditShellPage implements OnDestroy {
  private recipeService = inject(RecipeService);
  private fb = inject(FormBuilder);
  private uomService = inject(UnitOfMeasurementService);
  private ingredientService = inject(IngredientService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private _units: UnitOfMeasurement[] = [];
  private _ingredient: Ingredient | null = null;
  private valueChangesSubscription?: Subscription;
  private currentIngredientId: number | null = null;
  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    picture: [''],
    kilojoulesPerUnit: [0, [Validators.required, Validators.min(0)]],
    unitOfMeasurementId: [null as number | null, [Validators.required]],
    proteinPer100Unit: [null as number | null, [Validators.min(0)]],
    fatPer100Unit: [null as number | null, [Validators.min(0)]],
    carbohydratePer100Unit: [null as number | null, [Validators.min(0)]]
  });
  
  isEditMode: boolean = false;

  get ingredient(): Ingredient | null {
    return this._ingredient;
  }
  set ingredient(value: Ingredient | null) {
    this._ingredient = value;
  }

  get units() {
    return this._units;
  }

  set units(value: UnitOfMeasurement[]) {
    this._units = value;
  }

  placeholder = "https://theme-assets.getbento.com/sensei/351dfcd.sensei/assets/images/catering-item-placeholder-704x520.png";
  previewImageSrc: string | ArrayBuffer | null = this.placeholder;
  preview!: Ingredient;

  // Modal state
  isCancelModalOpen = false;
  isConfirmModalOpen = false;
  private pendingNavDecision?: Subject<boolean>;
  
  // Modal buttons
  cancelModalButtons: ModalButton[] = [
    {
      label: 'Cancel',
      variant: 'cancel',
      action: () => this.closeCancelModal()
    },
    {
      label: 'Discard Changes',
      variant: 'danger',
      action: () => this.confirmDiscard()
    }
  ];

  confirmModalButtons: ModalButton[] = [
    {
      label: 'Back',
      variant: 'cancel',
      action: () => this.closeConfirmModal()
    },
    {
      label: 'Confirm',
      variant: 'save',
      action: () => this.confirmSave()
    }
  ];

  get selectedUnitName(): string {
    const id = this.form.get('unitOfMeasurementId')?.value;
    return id ? this.units.find(u => u.id === id)?.name ?? 'units' : 'units';
  }

  private buildPreview(): Ingredient {
    const v = this.form.value;
    const uomId = Number(v.unitOfMeasurementId ?? 0);
    const uom = this.units.find(u => u.id === uomId)?.name ?? '';
    return {
      id: 0,
      name: v.name || 'Ingredient Name',
      picture: v.picture || undefined,
      kilojoulesPerUnit: Number(v.kilojoulesPerUnit ?? 0),
      unitOfMeasurementId: uomId,
      unitOfMeasurement: uom,
      proteinPer100Unit: v.proteinPer100Unit !== null ? Number(v.proteinPer100Unit) : undefined,
      fatPer100Unit: v.fatPer100Unit !== null ? Number(v.fatPer100Unit) : undefined,
      carbohydratePer100Unit: v.carbohydratePer100Unit !== null ? Number(v.carbohydratePer100Unit) : undefined
    } as Ingredient;
  }

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    const ingredientId = idParam ? Number(idParam) : null;

    // Set edit mode based on whether we have a valid ingredient ID
    this.isEditMode = ingredientId !== null && !Number.isNaN(ingredientId) && ingredientId > 0;

    // Load units first
    this.uomService.getAll().subscribe({
      next: (units) => {
        this.units = units;
        if (!this.form.value.unitOfMeasurementId && this.units.length > 0) {
          this.form.patchValue({ unitOfMeasurementId: this.units[0].id });
        }
        //if not editing or ingredient has been loaded build the preview
        if (!ingredientId || this.ingredient !== null) {
          // Build preview with default/empty form
          this.preview = this.buildPreview();
        }

        // Setup live updates
        this.valueChangesSubscription = this.form.valueChanges.subscribe(() => {
          this.preview = this.buildPreview();
        });
      },
      error: (err) => {
        console.error('Failed to load units:', err);
        this.toastService.show('Failed to load units of measurement.', 'error');
        this.router.navigate(['/ingredients']);
      }
    });

    // If edit mode, load ingredient separately
    if (ingredientId && !Number.isNaN(ingredientId) && ingredientId > 0) {
      this.currentIngredientId = ingredientId;
      
      this.ingredientService.getIngredientById(ingredientId).subscribe({
        next: (ingredient) => {
          this.ingredient = ingredient;
          this.form.patchValue({
            name: ingredient.name,
            picture: ingredient.picture || '',
            kilojoulesPerUnit: ingredient.kilojoulesPerUnit ?? 0,
            unitOfMeasurementId: ingredient.unitOfMeasurementId,
            proteinPer100Unit: ingredient.proteinPer100Unit ?? null,
            fatPer100Unit: ingredient.fatPer100Unit ?? null,
            carbohydratePer100Unit: ingredient.carbohydratePer100Unit ?? null
          });
          this.form.markAsPristine();
          //if units of measurement finished loading build the preview
          if (this.units.length > 0) {
            this.preview = this.buildPreview();
          }
        },
        error: (err) => {
          console.error('Failed to load ingredient:', err);
          this.toastService.show('Failed to load ingredient. Redirected back to list.', 'error');
          this.router.navigate(['/ingredients']);
        }
      });
    }
  }

  hasUnsavedChanges(nextUrl?: string): boolean {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    // If navigating back to recipe add/edit page and ingredient form is pristine, do not warn
    if (nextUrl && returnUrl && nextUrl.includes(returnUrl) && !this.form.dirty) {
      return false;
    }
    // Warn if ingredient form is dirty or if a recipe draft exists
    return this.form.dirty || !!this.recipeService.getDraftRecipe();
  }

  onCancel() {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '';
    if (this.hasUnsavedChanges(returnUrl)) {
      // Open modal if there are unsaved changes
      this.isCancelModalOpen = true;
    } else {
      // Set bypass flag before navigating back to recipe add/edit page
      if (returnUrl) {
        this.recipeService.setBypassUnsavedGuard(true);
      }
      this.navigateBack();
    }
  }

  closeCancelModal() {
    this.isCancelModalOpen = false;
    // If a navigation guard is awaiting a decision, emit false (do not navigate)
    if (this.pendingNavDecision) {
      this.pendingNavDecision.next(false);
      this.pendingNavDecision.complete();
      this.pendingNavDecision = undefined;
    }
  }

  confirmDiscard() {
    // Close modal first
    this.isCancelModalOpen = false;
    // If guard is awaiting, allow navigation and don't perform our own navigation
    if (this.pendingNavDecision) {
      this.pendingNavDecision.next(true);
      this.pendingNavDecision.complete();
      this.pendingNavDecision = undefined;
      return;
    }
    // Otherwise, this came from the Cancel button; navigate back explicitly
    this.navigateBack();
  }

  // Called by CanDeactivate guard to show the discard modal and resolve with user's choice
  requestDiscardConfirmationForNav(): Observable<boolean> {
    this.isCancelModalOpen = true;
    this.pendingNavDecision = new Subject<boolean>();
    return this.pendingNavDecision.asObservable();
  }

  navigateBack() {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (returnUrl) {
      this.router.navigateByUrl(returnUrl);
    } else {
      this.router.navigate(['/ingredients']);
    }
  }

  onSaveClick(event?: Event) {
    event?.preventDefault();
    
    if (this.form.invalid) {
      return;
    }
    
    // ensure preview is up-to-date
    this.preview = this.buildPreview();
    this.isConfirmModalOpen = true;
  }

  closeConfirmModal() {
    this.isConfirmModalOpen = false;
  }

  confirmSave() {
    this.closeConfirmModal();
    const dto = {
      name: this.form.value.name!,
      picture: this.form.value.picture || undefined,
      kilojoulesPerUnit: Number(this.form.value.kilojoulesPerUnit!),
      unitOfMeasurementId: Number(this.form.value.unitOfMeasurementId!),
      proteinPer100Unit: this.form.value.proteinPer100Unit ? Number(this.form.value.proteinPer100Unit) : undefined,
      fatPer100Unit: this.form.value.fatPer100Unit ? Number(this.form.value.fatPer100Unit) : undefined,
      carbohydratePer100Unit: this.form.value.carbohydratePer100Unit ? Number(this.form.value.carbohydratePer100Unit) : undefined
    };
    const request = this.isEditMode
      ? this.ingredientService.updateIngredient(this.currentIngredientId!, dto)
      : this.ingredientService.createIngredient(dto);

    request.subscribe({
      next: (result) => {
        this.form.markAsPristine();
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        if (returnUrl && !this.isEditMode) {
          // Set bypass flag before navigating back to recipe add/edit page
          this.recipeService.setBypassUnsavedGuard(true);
          this.router.navigate([returnUrl], {
            queryParams: { newIngredientId: result.id }
          });
        } else {
          this.router.navigate(['/ingredients']);
        }
        this.toastService.show(this.isEditMode ? 'Ingredient updated successfully!' : 'Ingredient added successfully!', 'success');
      },
      error: (err) => {
        console.error(`Error ${this.isEditMode ? 'updating' : 'creating'} ingredient:`, err);
        this.toastService.show(
          `Failed to ${this.isEditMode ? 'update' : 'add'} ingredient. Please try again.`,
          'error'
        );
      }
    });
  }

  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = this.placeholder;
  }

  ngOnDestroy() {
    this.valueChangesSubscription?.unsubscribe();

    // Only clear draft if there is a draft and not navigating to recipe add/edit shell page
    const nextUrl = window.location.pathname;
    const recipeEditRegex = /^\/recipes\/\d+\/edit$/;
    const recipeAddRegex = /^\/recipes\/add$/;
    const draft = this.recipeService.getDraftRecipe();
    if (draft && !(recipeEditRegex.test(nextUrl) || recipeAddRegex.test(nextUrl))) {
      this.recipeService.clearDraftRecipe();
    }
  }
}
