using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using WASD.API.Models;

namespace WASD.API.Data;

public class AppDbContext : IdentityDbContext<ApplicationUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Game> Games => Set<Game>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<UserGame> UserGames => Set<UserGame>();
    public DbSet<GameReview> GameReviews => Set<GameReview>();
    public DbSet<SupportTicket> SupportTickets => Set<SupportTicket>();
    public DbSet<TicketMessage> TicketMessages => Set<TicketMessage>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Configure Game entity
        builder.Entity<Game>(entity =>
        {
            entity.HasKey(g => g.Id);
            entity.Property(g => g.Price).HasPrecision(18, 2);
        });

        // Configure Order entity
        builder.Entity<Order>(entity =>
        {
            entity.HasKey(o => o.Id);
            entity.Property(o => o.TotalAmount).HasPrecision(18, 2);
            entity.Property(o => o.PlatformFeeCut).HasPrecision(18, 2);
            entity.Property(o => o.PublisherPayout).HasPrecision(18, 2);
        });

        builder.Entity<OrderItem>(entity =>
        {
            entity.HasKey(oi => oi.Id);
            entity.Property(oi => oi.Price).HasPrecision(18, 2);
        });

        // Configure UserGame entity
        builder.Entity<UserGame>(entity =>
        {
            entity.HasKey(ug => ug.Id);
            entity.HasOne(ug => ug.Game)
                  .WithMany()
                  .HasForeignKey(ug => ug.GameId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
