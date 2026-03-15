using RecipeApp.recipe_api.model;

namespace RecipeApp.recipe_api.Services;

public interface IUnitOfMeasurementService
{
    Task<IEnumerable<UnitOfMeasurementDTO>> GetAllAsync(CancellationToken cancellationToken);
    Task<UnitOfMeasurementDTO?> GetByIdAsync(int id, CancellationToken cancellationToken);
}