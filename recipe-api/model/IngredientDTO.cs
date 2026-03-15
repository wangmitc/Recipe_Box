using System.ComponentModel.DataAnnotations;

namespace RecipeApp.recipe_api.model;

public class IngredientDTO
{
    [MaxLength(100, ErrorMessage = "Name cannot exceed 100 characters.")]

    public required string Name { get; set; }
    [MaxLength(2048, ErrorMessage = "Picture URL cannot exceed 2048 characters.")]

    public string? Picture { get; set; }
    [Range(0, int.MaxValue, ErrorMessage = "Kilojoules must be a non-negative number.")]

    public int KilojoulesPerUnit { get; set; }
    
    public int UnitOfMeasurementId { get; set; }

    public double? ProteinPer100Unit { get; set; }
    public double? FatPer100Unit { get; set; }
    public double? CarbohydratePer100Unit { get; set; }

    public void Validate()
    {
        if (string.IsNullOrWhiteSpace(Name))
        {
            throw new ValidationException("Name is required.");
        }
        if (Name.Length > 100)
        {
            throw new ValidationException("Name cannot exceed 100 characters.");
        }
        if (!string.IsNullOrWhiteSpace(Picture) && Picture.Length > 2048)
        {
            throw new ValidationException("Picture URL cannot exceed 2048 characters.");
        }
        if (KilojoulesPerUnit < 0)
        {
            throw new ValidationException("Kilojoules must be a non-negative number.");
        }
        if (ProteinPer100Unit < 0)
        {
            throw new ValidationException("Protein per 100 unit must be a non-negative number.");
        }
        if (FatPer100Unit < 0)
        {
            throw new ValidationException("Fat per 100 unit must be a non-negative number.");
        }
        if (CarbohydratePer100Unit < 0)
        {
            throw new ValidationException("Carbohydrate per 100 unit must be a non-negative number.");
        }
    }
}
