export interface RecipeIngredient {
  id: number;
  name: string;
  quantity: number;
  unitOfMeasurement: string;
}

export interface Recipe {
  id: number;
  name: string;
  picture?: string | null;
  instructions: string;
  ingredients: RecipeIngredient[];
}

