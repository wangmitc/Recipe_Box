export interface IngredientDto {
  name: string;
  picture?: string;
  kilojoulesPerUnit: number;
  unitOfMeasurementId: number;
  proteinPer100Unit?: number;
  fatPer100Unit?: number;
  carbohydratePer100Unit?: number;
}
