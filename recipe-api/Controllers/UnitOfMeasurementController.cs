using Microsoft.AspNetCore.Mvc;
using RecipeApp.recipe_api.Services;
using RecipeApp.recipe_api.model;

namespace RecipeApp.recipe_api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class UnitOfMeasurementController : ControllerBase
{
    private readonly IUnitOfMeasurementService _service;
    private readonly ILogger<UnitOfMeasurementController> _logger;

    public UnitOfMeasurementController(IUnitOfMeasurementService service, ILogger<UnitOfMeasurementController> logger)
    {
        _service = service;
        _logger = logger;
    }

    // GET: api/UnitOfMeasurement
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        try
        {
            var items = await _service.GetAllAsync(cancellationToken);
            return Ok(items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get units of measurement.");
            return StatusCode(500, "Internal server error.");
        }
    }

    // GET: api/UnitOfMeasurement/5
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
    {
        if (id <= 0) return BadRequest("Invalid id.");

        try
        {
            var item = await _service.GetByIdAsync(id, cancellationToken);
            if (item is null) return NotFound();
            return Ok(item);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get unit of measurement with id {Id}.", id);
            return StatusCode(500, "Internal server error.");
        }
    }
}