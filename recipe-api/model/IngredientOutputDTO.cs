namespace RecipeApp.recipe_api.model;
public class IngredientOutputDTO : IngredientDTO
{
  public int Id { get; set; }
  
  public required string UnitOfMeasurement { get; set; }
}