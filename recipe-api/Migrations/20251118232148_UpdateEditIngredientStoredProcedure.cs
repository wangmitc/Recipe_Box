using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace recipe_api.Migrations
{
    /// <inheritdoc />
    public partial class UpdateEditIngredientStoredProcedure : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE edit_ingredient
                    @Id INT,
                    @Name NVARCHAR(100),
                    @Picture NVARCHAR(2048) = NULL,
                    @KilojoulesPerUnit INT,
                    @UnitOfMeasurementId INT,
                    @ProteinPer100Unit FLOAT = NULL,
                    @FatPer100Unit FLOAT = NULL,
                    @CarbohydratePer100Unit FLOAT = NULL
                AS
                BEGIN
                    SET NOCOUNT ON;

                    UPDATE Ingredients
                    SET Name = @Name,
                        Picture = @Picture,
                        KilojoulesPerUnit = @KilojoulesPerUnit,
                        UnitOfMeasurementId = @UnitOfMeasurementId,
                        ProteinPer100Unit = @ProteinPer100Unit,
                        FatPer100Unit = @FatPer100Unit,
                        CarbohydratePer100Unit = @CarbohydratePer100Unit
                    WHERE Id = @Id;

                    SELECT * FROM Ingredients WHERE Id = @Id;
                END
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE edit_ingredient
                    @Id INT,
                    @Name NVARCHAR(100),
                    @Picture NVARCHAR(2048) = NULL,
                    @KilojoulesPerUnit INT,
                    @UnitOfMeasurementId INT
                AS
                BEGIN
                    SET NOCOUNT ON;

                    UPDATE Ingredients
                    SET Name = @Name,
                        Picture = @Picture,
                        KilojoulesPerUnit = @KilojoulesPerUnit,
                        UnitOfMeasurementId = @UnitOfMeasurementId
                    WHERE Id = @Id;

                    SELECT * FROM Ingredients WHERE Id = @Id;
                END
            ");
            
        }
    }
}
