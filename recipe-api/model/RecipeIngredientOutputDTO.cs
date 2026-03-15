namespace RecipeApp.recipe_api.model;
public class RecipeIngredientOutputDTO : RecipeIngredientDTO
{
  public required string Name { get; set; }
  public required string UnitOfMeasurement { get; set; }
  public string? Picture { get; set; }
  public int KilojoulesPerUnit { get; set; }
}
