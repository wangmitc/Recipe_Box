using System.ComponentModel.DataAnnotations;
using System.Linq;

namespace RecipeApp.recipe_api.model;

public class RecipeDTO
{
    public required string Name { get; set; }
    
    public string? Picture { get; set; }
    
    public required string Instructions { get; set; }
    
    public List<RecipeIngredientDTO> Ingredients { get; set; } = new List<RecipeIngredientDTO>();
    
    public void Validate()
    {
        if (string.IsNullOrWhiteSpace(Name))
            throw new ValidationException("Name is required.");

        if (Name.Length > 200)
            throw new ValidationException("Name cannot exceed 200 characters.");

        if (!string.IsNullOrWhiteSpace(Picture) && Picture.Length > 2048)
            throw new ValidationException("Picture URL cannot exceed 2048 characters.");

        if (string.IsNullOrWhiteSpace(Instructions))
            throw new ValidationException("Instructions are required.");

        if (Ingredients is null || Ingredients.Count == 0)
            throw new ValidationException("At least one ingredient is required.");

        // Validate ingredient items
        var duplicateIds = Ingredients
            .GroupBy(i => i.Id)
            .Where(g => g.Count() > 1)
            .Select(g => g.Key)
            .ToList();
        if (duplicateIds.Count > 0)
            throw new ValidationException($"Duplicate ingredient ids: {string.Join(", ", duplicateIds)}");

        if (Ingredients.Any(i => i.Id <= 0))
            throw new ValidationException("Ingredient Id must be a positive number for all ingredients.");

        if (Ingredients.Any(i => i.Quantity <= 0))
            throw new ValidationException("Quantity must be greater than 0 for all ingredients.");
    }
}
