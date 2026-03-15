using Microsoft.AspNetCore.Mvc;
using RecipeApp.recipe_api.model;
using RecipeApp.recipe_api.Services;

namespace RecipeApp.recipe_api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class RecipesController : ControllerBase
{
    private readonly IRecipeService _recipeService;
    private readonly ILogger<RecipesController> _logger;

    public RecipesController(ILogger<RecipesController> logger, IRecipeService recipeService)
    {
        _logger = logger;
        _recipeService = recipeService;
    }

    // GET: api/Recipes
    [HttpGet]
    public async Task<ActionResult<IEnumerable<RecipeOutputDTO>>> GetRecipes(CancellationToken cancellationToken)
    {
        try
        {
            var recipes = await _recipeService.GetAllRecipesAsync(cancellationToken);
            return Ok(recipes);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while getting recipes.");
            return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<RecipeOutputDTO>> GetRecipe(int id, CancellationToken cancellationToken)
    {
        try
        {
            var recipe = await _recipeService.GetRecipeByIdAsync(id, cancellationToken);
            return Ok(recipe);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while getting recipe by ID.");
            return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
        }
    }

    [HttpGet("Search")]
    public async Task<ActionResult<IEnumerable<RecipeOutputDTO>>> SearchRecipes([FromQuery] string name, CancellationToken cancellationToken)
    {
        try
        {
            var recipes = await _recipeService.SearchRecipesAsync(name, cancellationToken);
            return Ok(recipes);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while searching for recipes.");
            return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
        }
    }

    // POST: api/Recipes/add
    [HttpPost("Add")]
    public async Task<ActionResult<RecipeOutputDTO>> PostRecipe(RecipeDTO dto, CancellationToken cancellationToken)
    {
        try
        {
            var createdRecipe = await _recipeService.CreateRecipeAsync(dto, cancellationToken);
            return CreatedAtAction(nameof(GetRecipe), new { id = createdRecipe.Id }, createdRecipe);
        }
        catch (System.ComponentModel.DataAnnotations.ValidationException ex)
        {
            return BadRequest($"Invalid recipe data: {ex.Message}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while creating a recipe.");
            return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
        }
    }

    // PUT: api/Recipes/Edit/{id}
    [HttpPut("Edit/{id}")]
    public async Task<ActionResult<RecipeOutputDTO>> EditRecipe(int id, RecipeDTO dto, CancellationToken cancellationToken)
    {
        try
        {
            var updatedRecipe = await _recipeService.UpdateRecipeAsync(id, dto, cancellationToken);
            return Ok(updatedRecipe);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (System.ComponentModel.DataAnnotations.ValidationException ex)
        {
            return BadRequest($"Invalid recipe data: {ex.Message}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while updating a recipe.");
            return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
        }
    }

    // DELETE: api/Recipes/{id}
    [HttpDelete("Delete/{id}")]
    public async Task<IActionResult> DeleteRecipe(int id, CancellationToken cancellationToken)
    {
        try
        {
            await _recipeService.DeleteRecipeAsync(id, cancellationToken);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while deleting a recipe.");
            return StatusCode(500, "Internal server error: Something went wrong while processing your request.");
        }
    }
}
