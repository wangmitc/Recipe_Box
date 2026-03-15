namespace RecipeApp.recipe_api.model;

public class IngredientRecipeUsageDTO
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public string? Picture { get; set; }
    public double Quantity { get; set; }
    public required string UnitOfMeasurement { get; set; }
}
