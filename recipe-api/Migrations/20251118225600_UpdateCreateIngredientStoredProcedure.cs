using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace recipe_api.Migrations
{
    /// <inheritdoc />
    public partial class UpdateCreateIngredientStoredProcedure : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE create_ingredient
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

                    INSERT INTO Ingredients (Name, Picture, KilojoulesPerUnit, UnitOfMeasurementId, ProteinPer100Unit, FatPer100Unit, CarbohydratePer100Unit)
                    VALUES (@Name, @Picture, @KilojoulesPerUnit, @UnitOfMeasurementId, @ProteinPer100Unit, @FatPer100Unit, @CarbohydratePer100Unit);

                    SELECT * FROM Ingredients WHERE Id = SCOPE_IDENTITY();
                END
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE create_ingredient
                    @Name NVARCHAR(100),
                    @Picture NVARCHAR(2048) = NULL,
                    @KilojoulesPerUnit INT,
                    @UnitOfMeasurementId INT
                AS
                BEGIN
                    SET NOCOUNT ON;

                    INSERT INTO Ingredients (Name, Picture, KilojoulesPerUnit, UnitOfMeasurementId)
                    VALUES (@Name, @Picture, @KilojoulesPerUnit, @UnitOfMeasurementId);

                    SELECT * FROM Ingredients WHERE Id = SCOPE_IDENTITY();
                END
            ");
        }
    }
}
