using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace recipe_api.Migrations
{
    /// <inheritdoc />
    public partial class EditIngredientStoredProcedure : Migration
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

                    -- Return the updated row (include all required Ingredient columns)
                    SELECT * FROM Ingredients WHERE Id = @Id;
                END");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS edit_ingredient");
        }
    }
}
