using Microsoft.EntityFrameworkCore;
using RecipeApp.recipe_api.model;

public class RecipeDbContext : DbContext
{
    public RecipeDbContext(DbContextOptions<RecipeDbContext> options)
        : base(options)
    {
    }

    public DbSet<Ingredient> Ingredients { get; set; } = null!;
    public DbSet<UnitOfMeasurement> UnitOfMeasurements { get; set; } = null!;
    public DbSet<Recipe> Recipes { get; set; } = null!;
    public DbSet<RecipeIngredient> RecipeIngredients { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Ingredient>(entity =>
        {
            // Configure columns previously decorated with DataAnnotations
            entity.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.Picture)
                .HasMaxLength(2048);

            entity.Property(e => e.KilojoulesPerUnit)
                .IsRequired();

            // Enforce non-negative kilojoules at the database level (use ToTable overload to attach relational constraint)
            entity.ToTable(tb => tb.HasCheckConstraint("CK_Ingredients_KilojoulesNonNegative", "KilojoulesPerUnit >= 0"));

            entity.HasOne(e => e.UnitOfMeasurement)
                .WithMany()
                .HasForeignKey(e => e.UnitOfMeasurementId)
                .OnDelete(DeleteBehavior.Restrict);
        });
        // Seed data for Ingredient
        modelBuilder.Entity<Ingredient>().HasData(
            new Ingredient { Id = 1, Name = "Sugar", KilojoulesPerUnit = 1700, UnitOfMeasurementId = 1 },
            new Ingredient { Id = 2, Name = "Salt", KilojoulesPerUnit = 0, UnitOfMeasurementId = 1 },
            new Ingredient { Id = 3, Name = "Olive Oil", KilojoulesPerUnit = 3700, UnitOfMeasurementId = 2 }
        );

        // Configure UnitOfMeasurement entity
        modelBuilder.Entity<UnitOfMeasurement>(entity =>
        {
            entity.ToTable("UnitsOfMeasurement");
            entity.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(10);
        });

        // Seed data for UnitOfMeasurement
        modelBuilder.Entity<UnitOfMeasurement>().HasData(
            new UnitOfMeasurement { Id = 1, Name = "g" },
            new UnitOfMeasurement { Id = 2, Name = "ml" }
        );

        // Configure Recipe entity
        modelBuilder.Entity<Recipe>(entity =>
        {
            entity.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(e => e.Picture)
                .HasMaxLength(2048);

            entity.Property(e => e.Instructions)
                .IsRequired();
        });

        // Configure RecipeIngredient (join table for many-to-many)
        modelBuilder.Entity<RecipeIngredient>(entity =>
        {
            entity.HasKey(ri => new { ri.RecipeId, ri.IngredientId });

            entity.HasOne(ri => ri.Recipe)
                .WithMany(r => r.RecipeIngredients)
                .HasForeignKey(ri => ri.RecipeId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(ri => ri.Ingredient)
                .WithMany(i => i.RecipeIngredients)
                .HasForeignKey(ri => ri.IngredientId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Seed data for Recipe
        modelBuilder.Entity<Recipe>().HasData(
            new Recipe 
            { 
                Id = 1, 
                Name = "Simple Syrup", 
                Instructions = "1. Combine equal parts sugar and water in a saucepan.\n2. Heat over medium heat, stirring until sugar dissolves.\n3. Remove from heat and let cool.\n4. Store in a sealed container in the refrigerator.",
                Picture = "https://images.unsplash.com/photo-1481931098730-318b6f776db0?w=400"
            },
            new Recipe 
            { 
                Id = 2, 
                Name = "Garlic Olive Oil", 
                Instructions = "1. Peel and crush garlic cloves.\n2. Heat olive oil in a small saucepan over low heat.\n3. Add crushed garlic and a pinch of salt.\n4. Cook for 5-7 minutes until fragrant but not browned.\n5. Strain and store in a glass bottle.",
                Picture = "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400"
            }
        );

        // Seed data for RecipeIngredient (recipe-ingredient associations)
        modelBuilder.Entity<RecipeIngredient>().HasData(
            // Simple Syrup recipe uses Sugar
            new RecipeIngredient { RecipeId = 1, IngredientId = 1, Quantity = 200 },
            // Garlic Olive Oil recipe uses Olive Oil and Salt
            new RecipeIngredient { RecipeId = 2, IngredientId = 3, Quantity = 50 },
            new RecipeIngredient { RecipeId = 2, IngredientId = 2, Quantity = 5 }
        );

    }
}