using Microsoft.EntityFrameworkCore;
using RecipeApp.recipe_api.model;
using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;

namespace RecipeApp.recipe_api.Services;

public class IngredientService : IIngredientService
{
    private readonly RecipeDbContext _context;

    public IngredientService(RecipeDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<IngredientOutputDTO>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await _context.Ingredients
            .Select(IngredientToOutputDTO)
            .ToListAsync(cancellationToken);
    }

    public async Task<IngredientOutputDTO> PostAsync(IngredientDTO dto, CancellationToken cancellationToken)
    {
        dto.Validate();
        var validUnitOfMeasurement = await UnitOfMeasurementIdExists(dto.UnitOfMeasurementId, cancellationToken);
        if (!validUnitOfMeasurement)
        {
            throw new ValidationException($"UnitOfMeasurementId {dto.UnitOfMeasurementId} does not exist.");
        }

        // Execute the stored procedure to create the ingredient
        List<Ingredient> ingredients = await _context.Ingredients
            .FromSqlInterpolated($"exec create_ingredient {dto.Name}, {dto.Picture}, {dto.KilojoulesPerUnit}, {dto.UnitOfMeasurementId}, {dto.ProteinPer100Unit}, {dto.FatPer100Unit}, {dto.CarbohydratePer100Unit}")
            .ToListAsync(cancellationToken);

        // Ensure we can use .First() by checking if there is a first value or if it is null
        if (ingredients.FirstOrDefault() is null)
        {
            throw new InvalidOperationException("Failed to create the ingredient.");
        }
        // Retrieve the created ingredient to return as DTO, I have to do this as the above ingredients is missing the navigation property
        return await GetByIdAsync(ingredients.First().Id, cancellationToken);
    }

    public async Task<IngredientOutputDTO> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var ingredient = await _context.Ingredients
            .Where(i => i.Id == id)
            .Select(IngredientToOutputDTO)
            .SingleOrDefaultAsync(cancellationToken);

        if (ingredient is null)
        {
            throw new KeyNotFoundException($"Ingredient with ID {id} was not found.");
        }
        return ingredient;
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken)
    {
        // Check if ingredient is used in any recipes
        var isUsedInRecipes = await _context.RecipeIngredients
            .AnyAsync(ri => ri.IngredientId == id, cancellationToken);
        
        if (isUsedInRecipes)
        {
            throw new ValidationException($"Cannot delete ingredient with ID {id} because it is used in one or more recipes.");
        }

        // Execute the stored procedure and check affected rows
        var affectedRows = await _context.Database.ExecuteSqlInterpolatedAsync($"exec delete_ingredient_by_id {id}", cancellationToken);
        if (affectedRows == 0)
        {
            throw new KeyNotFoundException($"Ingredient with ID {id} was not found.");
        }
    }

    public async Task<IngredientOutputDTO> EditAsync(int id, IngredientDTO dto, CancellationToken cancellationToken)
    {
        dto.Validate();
        var validUnitOfMeasurement = await UnitOfMeasurementIdExists(dto.UnitOfMeasurementId, cancellationToken);
        if (!validUnitOfMeasurement)
        {
            throw new ValidationException($"UnitOfMeasurementId {dto.UnitOfMeasurementId} does not exist.");
        }

        List<Ingredient> ingredient = await _context.Ingredients
            .FromSqlInterpolated($"exec edit_ingredient {id}, {dto.Name}, {dto.Picture}, {dto.KilojoulesPerUnit}, {dto.UnitOfMeasurementId}, {dto.ProteinPer100Unit}, {dto.FatPer100Unit}, {dto.CarbohydratePer100Unit}")
            .ToListAsync(cancellationToken);

        var firstIngredient = ingredient.FirstOrDefault();
        // Check if the ingredient was updated
        if (firstIngredient is null)
        {
            throw new KeyNotFoundException($"Ingredient with ID {id} was not found.");
        }
        // Retrieve the edited ingredient to return as DTO. This is necessary because the stored procedure result lacks the navigation property.
        return await GetByIdAsync(firstIngredient.Id, cancellationToken);
    }

    // Expression-based projection so EF Core can translate the navigation access server-side
    private static readonly Expression<Func<Ingredient, IngredientOutputDTO>> IngredientToOutputDTO = ingredient => new IngredientOutputDTO
    {
        Id = ingredient.Id,
        Name = ingredient.Name,
        Picture = ingredient.Picture,
        KilojoulesPerUnit = ingredient.KilojoulesPerUnit,
        UnitOfMeasurementId = ingredient.UnitOfMeasurement.Id,
        UnitOfMeasurement = ingredient.UnitOfMeasurement.Name,
        ProteinPer100Unit = ingredient.ProteinPer100Unit,
        FatPer100Unit = ingredient.FatPer100Unit,
        CarbohydratePer100Unit = ingredient.CarbohydratePer100Unit
    };

    public async Task<IEnumerable<IngredientOutputDTO>> SearchAsync(string searchTerm, CancellationToken cancellationToken)
    {
        // If search term is null or empty, return all ingredients
        if (string.IsNullOrWhiteSpace(searchTerm))
        {
            return await GetAllAsync(cancellationToken);
        }

        // Search for ingredients where the name contains the search term (case-insensitive)
        return await _context.Ingredients
            .Where(i => i.Name.Trim().ToLower().Contains(searchTerm.Trim().ToLower()))
            .Select(IngredientToOutputDTO)
            .ToListAsync(cancellationToken);
    }

    private async Task<bool> UnitOfMeasurementIdExists(int unitOfMeasurementId, CancellationToken cancellationToken)
    {
        return await _context.UnitOfMeasurements
            .Where(u => u.Id == unitOfMeasurementId)
            .AnyAsync(cancellationToken);
    }

    public async Task<IEnumerable<IngredientRecipeUsageDTO>> GetRecipesUsingIngredientAsync(int ingredientId, CancellationToken cancellationToken)
    {
        // Ensure the ingredient exists to provide clear feedback
        var exists = await _context.Ingredients.AnyAsync(i => i.Id == ingredientId, cancellationToken);
        if (!exists)
        {
            throw new KeyNotFoundException($"Ingredient with ID {ingredientId} was not found.");
        }

        // Find all recipes that reference this ingredient (via join table) and project minimal data + specific usage
        var recipes = await _context.Recipes
            .Where(r => r.RecipeIngredients.Any(ri => ri.IngredientId == ingredientId))
            .Select(r => new IngredientRecipeUsageDTO
            {
                Id = r.Id,
                Name = r.Name,
                Picture = r.Picture,
                Quantity = r.RecipeIngredients
                    .Where(ri => ri.IngredientId == ingredientId)
                    .Select(ri => ri.Quantity)
                    .FirstOrDefault(),
                UnitOfMeasurement = r.RecipeIngredients
                    .Where(ri => ri.IngredientId == ingredientId)
                    .Select(ri => ri.Ingredient.UnitOfMeasurement.Name)
                    .First()!
            })
            .ToListAsync(cancellationToken);

        return recipes;
    }
}