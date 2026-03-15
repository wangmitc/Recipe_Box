using RecipeApp.recipe_api.model;

namespace RecipeApp.recipe_api.Services;

public interface IRecipeService
{
    Task<List<RecipeOutputDTO>> GetAllRecipesAsync(CancellationToken cancellationToken);

    Task<RecipeOutputDTO> GetRecipeByIdAsync(int id, CancellationToken cancellationToken);

    Task<RecipeOutputDTO> CreateRecipeAsync(RecipeDTO dto, CancellationToken cancellationToken);

    Task DeleteRecipeAsync(int id, CancellationToken cancellationToken);
    Task<RecipeOutputDTO> UpdateRecipeAsync(int id, RecipeDTO dto, CancellationToken cancellationToken);
    Task<List<RecipeOutputDTO>> SearchRecipesAsync(string name, CancellationToken cancellationToken);
}
