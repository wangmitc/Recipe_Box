export interface Ingredient {
  id: number;
  name: string;
  picture?: string;
  kilojoulesPerUnit: number;
  unitOfMeasurementId: number;
  unitOfMeasurement: string;
  proteinPer100Unit?: number;
  fatPer100Unit?: number;
  carbohydratePer100Unit?: number;
}