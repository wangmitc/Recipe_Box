namespace RecipeApp.recipe_api.model;

public class RecipeOutputDTO : RecipeDTO
{
    public int Id { get; set; }
    
    // Override with output DTO for displaying full ingredient details
    public new List<RecipeIngredientOutputDTO> Ingredients { get; set; } = new();
}
