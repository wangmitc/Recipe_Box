using Microsoft.EntityFrameworkCore;
using RecipeApp.recipe_api.model;
using System.Linq.Expressions;

namespace RecipeApp.recipe_api.Services;

public class UnitOfMeasurementService : IUnitOfMeasurementService
{
    private readonly RecipeDbContext _context;

    public UnitOfMeasurementService(RecipeDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<UnitOfMeasurementDTO>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await _context.UnitOfMeasurements
            .Select(UnitToDto)
            .ToListAsync(cancellationToken);
    }

    public async Task<UnitOfMeasurementDTO?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        return await _context.UnitOfMeasurements
            .Where(u => u.Id == id)
            .Select(UnitToDto)
            .SingleOrDefaultAsync(cancellationToken);
    }
    private static readonly Expression<Func<UnitOfMeasurement, UnitOfMeasurementDTO>> UnitToDto = u => new UnitOfMeasurementDTO
    {
        Id = u.Id,
        Name = u.Name
    };
}
