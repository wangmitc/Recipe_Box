using Xunit;
using RecipeApp.recipe_api.Services;
using RecipeApp.recipe_api.model;
using System.Threading.Tasks;
using System.ComponentModel.DataAnnotations;
using System.Threading;

namespace RecipeApp.recipe_api.UnitTests.Services
{
  public class RecipeAPI_IngredientConstraintsTests
  {

    // An ingredient cannot be added with a blank name
    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public async Task AddIngredient_BlankName_ThrowsValidationException(string name)
    {
      var ingredient = new IngredientDTO
      {
        Name = name, // Blank name
        KilojoulesPerUnit = 100,
        UnitOfMeasurementId = 2
      };
      IngredientService sut = new IngredientService(null);
      var exception = await Record.ExceptionAsync(() => sut.PostAsync(ingredient, CancellationToken.None));
      Assert.IsType<ValidationException>(exception);
    }

    // An ingredient's kilojoules per unit must be a non-negative number
    [Theory]
    [InlineData(-1)]
    [InlineData(-50)]
    [InlineData(-100)]
    public void ValidateIngredient_NegativeKilojoules_ThrowsValidationException(int kilojoules)
    {
      var ingredient = new IngredientDTO
      {
        Name = "Flour",
        KilojoulesPerUnit = kilojoules, // Negative kilojoules
        UnitOfMeasurementId = 1
      };
      var exception = Record.Exception(() => ingredient.Validate());
      Assert.IsType<ValidationException>(exception);
    }
    
    [Theory]
    [InlineData(0)]
    [InlineData(5)]
    [InlineData(25.5)]
    public void ValidateIngredient_ValidProtein_ThrowsValidationException(double protein)
    {
      var ingredient = new IngredientDTO
      {
        Name = "Sugar",
        KilojoulesPerUnit = 10, // Valid kilojoules
        ProteinPer100Unit = protein,
        UnitOfMeasurementId = 1
      };
      var exception = Record.Exception(() => ingredient.Validate());
      Assert.Null(exception);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-5)]
    [InlineData(-25.5)]
    public void ValidateIngredient_InvalidProtein_ThrowsValidationException(double protein)
    {
      var ingredient = new IngredientDTO
      {
        Name = "Sugar",
        KilojoulesPerUnit = 10, // Valid kilojoules
        ProteinPer100Unit = protein,
        UnitOfMeasurementId = 1
      };
      var exception = Record.Exception(() => ingredient.Validate());
      Assert.IsType<ValidationException>(exception);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(5)]
    [InlineData(25.5)]
    public void ValidateIngredient_ValidFat_ThrowsValidationException(double fat)
    {
      var ingredient = new IngredientDTO
      {
        Name = "Sugar",
        KilojoulesPerUnit = 10, // Valid kilojoules
        FatPer100Unit = fat,
        UnitOfMeasurementId = 1
      };
      var exception = Record.Exception(() => ingredient.Validate());
      Assert.Null(exception);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-5)]
    [InlineData(-25.5)]
    public void ValidateIngredient_InvalidFat_ThrowsValidationException(double fat)
    {
      var ingredient = new IngredientDTO
      {
        Name = "Sugar",
        KilojoulesPerUnit = 10, // Valid kilojoules
        FatPer100Unit = fat,
        UnitOfMeasurementId = 1
      };
      var exception = Record.Exception(() => ingredient.Validate());
      Assert.IsType<ValidationException>(exception);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(5)]
    [InlineData(25.5)]
    public void ValidateIngredient_ValidCarbohydrate_ThrowsValidationException(double carb)
    {
      var ingredient = new IngredientDTO
      {
        Name = "Sugar",
        KilojoulesPerUnit = 10, // Valid kilojoules
        CarbohydratePer100Unit = carb,
        UnitOfMeasurementId = 1
      };
      var exception = Record.Exception(() => ingredient.Validate());
      Assert.Null(exception);
    }
  

    [Theory]
    [InlineData(-1)]
    [InlineData(-5)]
    [InlineData(-25.5)]
    public void ValidateIngredient_InvalidCarbohydrate_ThrowsValidationException(double carb)
    {
      var ingredient = new IngredientDTO
      {
        Name = "Sugar",
        KilojoulesPerUnit = 10, // Valid kilojoules
        CarbohydratePer100Unit = carb,
        UnitOfMeasurementId = 1
      };
      var exception = Record.Exception(() => ingredient.Validate());
      Assert.IsType<ValidationException>(exception);
    }
  }
}