using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace recipe_api.Migrations
{
    /// <inheritdoc />
    public partial class AddAdditionalNutrientsData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<double>(
                name: "CarbohydratePer100Unit",
                table: "Ingredients",
                type: "float",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "FatPer100Unit",
                table: "Ingredients",
                type: "float",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "ProteinPer100Unit",
                table: "Ingredients",
                type: "float",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "CarbohydratePer100Unit", "FatPer100Unit", "ProteinPer100Unit" },
                values: new object[] { null, null, null });

            migrationBuilder.UpdateData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "CarbohydratePer100Unit", "FatPer100Unit", "ProteinPer100Unit" },
                values: new object[] { null, null, null });

            migrationBuilder.UpdateData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "CarbohydratePer100Unit", "FatPer100Unit", "ProteinPer100Unit" },
                values: new object[] { null, null, null });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CarbohydratePer100Unit",
                table: "Ingredients");

            migrationBuilder.DropColumn(
                name: "FatPer100Unit",
                table: "Ingredients");

            migrationBuilder.DropColumn(
                name: "ProteinPer100Unit",
                table: "Ingredients");
        }
    }
}
