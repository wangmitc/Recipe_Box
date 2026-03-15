using System.Collections.Generic;
using System.Threading.Tasks;
using RecipeApp.recipe_api.model;

namespace RecipeApp.recipe_api.Services;

public interface IIngredientService
{
    Task<IEnumerable<IngredientOutputDTO>> GetAllAsync(CancellationToken cancellationToken);
    Task<IngredientOutputDTO> PostAsync(IngredientDTO dto, CancellationToken cancellationToken);
    Task<IngredientOutputDTO> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task DeleteAsync(int id, CancellationToken cancellationToken);
    Task<IngredientOutputDTO> EditAsync(int id, IngredientDTO dto, CancellationToken cancellationToken);
    Task<IEnumerable<IngredientOutputDTO>> SearchAsync(string searchTerm, CancellationToken cancellationToken);
        Task<IEnumerable<IngredientRecipeUsageDTO>> GetRecipesUsingIngredientAsync(int ingredientId, CancellationToken cancellationToken);
}