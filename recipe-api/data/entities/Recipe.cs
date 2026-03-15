namespace RecipeApp.recipe_api.model;

public class Recipe
{
    public int Id { get; set; }

    public required string Name { get; set; }

    public string? Picture { get; set; }

    public required string Instructions { get; set; }

    // Navigation property for many-to-many relationship with Ingredients
    public ICollection<RecipeIngredient> RecipeIngredients { get; set; } = new List<RecipeIngredient>();
}
