using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using RecipeApp.recipe_api.model;
using RecipeApp.recipe_api.Services;


/// <summary>
/// API controller for managing ingredient resources.
/// Handles HTTP requests for retrieving ingredient data.
/// </summary>
[Route("api/[controller]")]
[ApiController]
public class IngredientsController : ControllerBase
{

	private readonly IIngredientService _ingredientService;

	private readonly ILogger<IngredientsController> _logger;

	public IngredientsController(ILogger<IngredientsController> logger, IIngredientService ingredientService)
	{
		_logger = logger;
		_ingredientService = ingredientService;
	}

	// GET: api/Ingredients
	[HttpGet]
	public async Task<ActionResult<IEnumerable<IngredientOutputDTO>>> GetIngredients(CancellationToken cancellationToken)
	{
		try
		{
			var ingredients = await _ingredientService.GetAllAsync(cancellationToken);
			return Ok(ingredients);
		}
		catch (Exception ex)
		{
			_logger.LogError(ex, "An error occurred while getting ingredients.");
			return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
		}
	}
	// GET: api/Ingredients/{id}
	[HttpGet("{id}")]
	public async Task<ActionResult<IngredientOutputDTO>> GetIngredient(int id, CancellationToken cancellationToken)
	{
		try
		{
			var ingredient = await _ingredientService.GetByIdAsync(id, cancellationToken);
			return Ok(ingredient);
		}
		catch (KeyNotFoundException ex)
		{
			return NotFound(ex.Message);
		}
		catch (Exception ex)
		{
			_logger.LogError(ex, "An error occurred while getting ingredient by ID.");
			return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
		}
	}

	// GET: api/Ingredients/{id}/recipes
	[HttpGet("{id}/recipes")]
	public async Task<ActionResult<IEnumerable<IngredientRecipeUsageDTO>>> GetRecipesUsingIngredient(int id, CancellationToken cancellationToken)
	{
		try
		{
			var recipes = await _ingredientService.GetRecipesUsingIngredientAsync(id, cancellationToken);
			return Ok(recipes);
		}
		catch (KeyNotFoundException ex)
		{
			return NotFound(ex.Message);
		}
		catch (Exception ex)
		{
			_logger.LogError(ex, "An error occurred while getting recipes for ingredient.");
			return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
		}
	}

	// POST: api/Ingredients/add
	[HttpPost("add")]
	public async Task<ActionResult<IngredientOutputDTO>> PostIngredient(IngredientDTO dto, CancellationToken cancellationToken)
	{
		try
		{
			var createdIngredient = await _ingredientService.PostAsync(dto, cancellationToken);
			return CreatedAtAction(nameof(GetIngredients), new { id = createdIngredient.Id }, createdIngredient);
		}
		catch (ValidationException ex)
		{
			// Something in the DB constraints failed
			return BadRequest($"Invalid ingredient data: {ex.Message}");
		}
		catch (Exception ex)
		{
			_logger.LogError(ex, "An error occurred while creating an ingredient.");
			return StatusCode(500, "Internal server error: Something went wrong while processing your request .");
		}
	}

	[HttpDelete("Delete/{id}")]
	public async Task<IActionResult> DeleteIngredient(int id, CancellationToken cancellationToken)
	{
		try
		{
			await _ingredientService.DeleteAsync(id, cancellationToken);
			return NoContent();
		}
		catch (KeyNotFoundException ex)
		{
			return NotFound(ex.Message);
		}
		catch (ValidationException ex)
		{
			return BadRequest(ex.Message);
		}
		catch (Exception ex)
		{
			_logger.LogError(ex, "An error occurred while deleting an ingredient.");
			return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
		}
	}

	[HttpPut("Edit/{id}")]
	public async Task<IActionResult> EditIngredient(int id, IngredientDTO dto, CancellationToken cancellationToken)
	{
		try
		{
			var editedIngredient = await _ingredientService.EditAsync(id, dto, cancellationToken);
			return Ok(editedIngredient);
		}
		catch (KeyNotFoundException ex)
		{
			return NotFound(ex.Message);
		}
		catch (ValidationException ex)
		{
			return BadRequest($"Invalid ingredient data: {ex.Message}");
		}
		catch (Exception ex)
		{
			_logger.LogError(ex, "An error occurred while editing an ingredient.");
			return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
		}
	}

	// GET: api/Ingredients/search?query=sugar
	[HttpGet("search")]
	public async Task<ActionResult<IEnumerable<IngredientOutputDTO>>> SearchIngredients([FromQuery] string query, CancellationToken cancellationToken)
	{
		try
		{
			var ingredients = await _ingredientService.SearchAsync(query, cancellationToken);
			return Ok(ingredients);
		}
		catch (Exception ex)
		{
			_logger.LogError(ex, "An error occurred while searching ingredients.");
			return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
		}
	}

}