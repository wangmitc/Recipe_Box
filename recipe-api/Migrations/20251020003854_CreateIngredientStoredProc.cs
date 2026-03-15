using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace recipe_api.Migrations
{
    /// <inheritdoc />
    public partial class CreateIngredientStoredProc : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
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

                    DECLARE @NewId INT = CAST(SCOPE_IDENTITY() AS INT);

                    SELECT * FROM Ingredients WHERE Id = @NewId;
                END
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"DROP PROCEDURE IF EXISTS create_ingredient;");
        }
    }
}
