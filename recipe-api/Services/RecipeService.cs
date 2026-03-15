using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using RecipeApp.recipe_api.model;

namespace RecipeApp.recipe_api.Services;

public class RecipeService : IRecipeService
{
    private readonly RecipeDbContext _context;

    public RecipeService(RecipeDbContext context)
    {
        _context = context;
    }

	public async Task<List<RecipeOutputDTO>> GetAllRecipesAsync(CancellationToken cancellationToken)
	{
		return await _context.Recipes
			.Select(RecipeToOutputDTO)
			.ToListAsync(cancellationToken);

	}
	public async Task<RecipeOutputDTO> CreateRecipeAsync(RecipeDTO dto, CancellationToken cancellationToken)
	{
		dto.Validate();
		// Validate that all ingredients exist
		var ingredientIds = dto.Ingredients.Select(i => i.Id).ToList();
		var existingIngredients = await _context.Ingredients
			.Where(i => ingredientIds.Contains(i.Id))
			.Select(i => i.Id)
			.ToListAsync(cancellationToken);

		var missingIds = ingredientIds.Except(existingIngredients).ToList();
		if (missingIds.Any())
		{
			throw new ValidationException($"The following ingredient IDs do not exist: {string.Join(", ", missingIds)}");
		}

		var recipe = new Recipe
		{
			Name = dto.Name,
			Picture = dto.Picture,
			Instructions = dto.Instructions,
			RecipeIngredients = dto.Ingredients
				.Select(ingredient => new RecipeIngredient
				{
					IngredientId = ingredient.Id,
					Quantity = ingredient.Quantity
				})
				.ToList()
		};

		_context.Recipes.Add(recipe);
		await _context.SaveChangesAsync(cancellationToken);

		// Fetch and return the created recipe with full details
		return await GetRecipeByIdAsync(recipe.Id, cancellationToken);
	}

	public async Task<RecipeOutputDTO> GetRecipeByIdAsync(int id, CancellationToken cancellationToken)
	{
		var recipe = await _context.Recipes
			.Select(RecipeToOutputDTO)
			.SingleOrDefaultAsync(r => r.Id == id, cancellationToken);

		if (recipe is null)
		{
			throw new KeyNotFoundException($"Recipe with ID {id} was not found.");
		}
		return recipe;
	}

	public async Task DeleteRecipeAsync(int id, CancellationToken cancellationToken)
	{
			var affected = await _context.Recipes
					.Where(r => r.Id == id)
					.ExecuteDeleteAsync(cancellationToken);

			if (affected == 0)
			{
					throw new KeyNotFoundException($"Recipe with ID {id} was not found.");
			}
	}

	public async Task<RecipeOutputDTO> UpdateRecipeAsync(int id, RecipeDTO dto, CancellationToken cancellationToken)
	{
		dto.Validate();

		// Check if recipe exists
		var recipe = await _context.Recipes
			.Include(r => r.RecipeIngredients)
			.FirstOrDefaultAsync(r => r.Id == id, cancellationToken);

		if (recipe is null)
		{
			throw new KeyNotFoundException($"Recipe with ID {id} was not found.");
		}

		// Validate that all ingredients exist
		var ingredientIds = dto.Ingredients.Select(i => i.Id).ToList();
		var existingIngredients = await _context.Ingredients
			.Where(i => ingredientIds.Contains(i.Id))
			.Select(i => i.Id)
			.ToListAsync(cancellationToken);

		var missingIds = ingredientIds.Except(existingIngredients).ToList();
		if (missingIds.Any())
		{
			throw new ValidationException($"The following ingredient IDs do not exist: {string.Join(", ", missingIds)}");
		}

		// Update recipe properties
		recipe.Name = dto.Name;
		recipe.Picture = dto.Picture;
		recipe.Instructions = dto.Instructions;
		// Update RecipeIngredients - map input DTOs to entities
		recipe.RecipeIngredients = dto.Ingredients.AsQueryable().Select(DtoToRecipeIngredient).ToList();
		await _context.SaveChangesAsync(cancellationToken);

		// Fetch and return the updated recipe with full details
		return await GetRecipeByIdAsync(recipe.Id, cancellationToken);
	}

	public async Task<List<RecipeOutputDTO>> SearchRecipesAsync(string name, CancellationToken cancellationToken)
	{
		return await _context.Recipes
			.Where(r => r.Name.Trim().Contains(name.Trim()))
			.Select(RecipeToOutputDTO)
			.ToListAsync(cancellationToken);
	}

	private static readonly Expression<Func<RecipeIngredient, RecipeIngredientOutputDTO>> RecipeIngredientToOutputDTO = ri => new RecipeIngredientOutputDTO
	{
		Id = ri.Ingredient.Id,
		Name = ri.Ingredient.Name,
		Quantity = ri.Quantity,
		UnitOfMeasurement = ri.Ingredient.UnitOfMeasurement.Name,
		Picture = ri.Ingredient.Picture,
		KilojoulesPerUnit = ri.Ingredient.KilojoulesPerUnit
	};

	private static readonly Expression<Func<Recipe, RecipeOutputDTO>> RecipeToOutputDTO = recipe => new RecipeOutputDTO
	{
		Id = recipe.Id,
		Name = recipe.Name,
		Picture = recipe.Picture,
		Instructions = recipe.Instructions,
		Ingredients = recipe.RecipeIngredients.AsQueryable().Select(RecipeIngredientToOutputDTO).ToList()
	};

	private static readonly Expression<Func<RecipeIngredientDTO, RecipeIngredient>> DtoToRecipeIngredient = dto => new RecipeIngredient
	{
		IngredientId = dto.Id,
		Quantity = dto.Quantity
	};
}
