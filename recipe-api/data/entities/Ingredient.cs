namespace RecipeApp.recipe_api.model;

public class Ingredient
{
    public int Id { get; set; }

    public required string Name { get; set; }

    public string? Picture { get; set; }

    public int KilojoulesPerUnit { get; set; }

    public double? ProteinPer100Unit { get; set; }

    public double? FatPer100Unit { get; set; }

    public double? CarbohydratePer100Unit { get; set; }

    public int UnitOfMeasurementId { get; set; }

    // Navigation properties
    public UnitOfMeasurement UnitOfMeasurement { get; set; } = null!;
    
    public ICollection<RecipeIngredient> RecipeIngredients { get; set; } = new List<RecipeIngredient>();
}