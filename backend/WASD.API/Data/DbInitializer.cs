using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using WASD.API.Models;

namespace WASD.API.Data;

public static class DbInitializer
{
    public static async Task SeedDataAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

        // Ensure database is created
        await context.Database.EnsureCreatedAsync();

        // 1. Seed Roles
        string[] roleNames = { "Admin", "Mod", "Publisher", "CustomerCare", "User" };
        foreach (var roleName in roleNames)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new IdentityRole(roleName));
            }
        }

        // 2. Seed Demo Accounts
        var defaultPassword = "Password123!";

        // Admin Persona
        var adminUser = await userManager.FindByEmailAsync("admin@wasd.com");
        if (adminUser == null)
        {
            adminUser = new ApplicationUser
            {
                UserName = "admin@wasd.com",
                Email = "admin@wasd.com",
                FullName = "WASD System Admin",
                AvatarUrl = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
                Bio = "Chief Platform Operations Administrator",
                EmailConfirmed = true,
                WalletBalance = 9999.00m,
                IsPublisherFeePaid = true
            };
            await userManager.CreateAsync(adminUser, defaultPassword);
            await userManager.AddToRoleAsync(adminUser, "Admin");
        }

        // Moderator Persona
        var modUser = await userManager.FindByEmailAsync("mod@wasd.com");
        if (modUser == null)
        {
            modUser = new ApplicationUser
            {
                UserName = "mod@wasd.com",
                Email = "mod@wasd.com",
                FullName = "Alex ModVanguard",
                AvatarUrl = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
                Bio = "Lead Content Approver & Age Rating Specialist",
                EmailConfirmed = true,
                WalletBalance = 500.00m,
                IsPublisherFeePaid = false
            };
            await userManager.CreateAsync(modUser, defaultPassword);
            await userManager.AddToRoleAsync(modUser, "Mod");
        }

        // Publisher Persona
        var publisherUser = await userManager.FindByEmailAsync("publisher@wasd.com");
        if (publisherUser == null)
        {
            publisherUser = new ApplicationUser
            {
                UserName = "publisher@wasd.com",
                Email = "publisher@wasd.com",
                FullName = "Apex Game Studios",
                AvatarUrl = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
                Bio = "Independent AAA & Indie Game Creator",
                EmailConfirmed = true,
                WalletBalance = 2450.00m,
                IsPublisherFeePaid = true
            };
            await userManager.CreateAsync(publisherUser, defaultPassword);
            await userManager.AddToRoleAsync(publisherUser, "Publisher");
        }

        // Customer Care Persona
        var supportUser = await userManager.FindByEmailAsync("support@wasd.com");
        if (supportUser == null)
        {
            supportUser = new ApplicationUser
            {
                UserName = "support@wasd.com",
                Email = "support@wasd.com",
                FullName = "Sarah SupportHero",
                AvatarUrl = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
                Bio = "WASD Customer Satisfaction Specialist",
                EmailConfirmed = true,
                WalletBalance = 100.00m,
                IsPublisherFeePaid = false
            };
            await userManager.CreateAsync(supportUser, defaultPassword);
            await userManager.AddToRoleAsync(supportUser, "CustomerCare");
        }

        // End User Persona
        var endUser = await userManager.FindByEmailAsync("user@wasd.com");
        if (endUser == null)
        {
            endUser = new ApplicationUser
            {
                UserName = "user@wasd.com",
                Email = "user@wasd.com",
                FullName = "Jordan ProGamer",
                AvatarUrl = "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80",
                Bio = "Hardcore RPG & Strategy Gamer",
                EmailConfirmed = true,
                WalletBalance = 175.50m,
                HoursPlayedTotal = 148,
                LastPlayedGameTitle = "Cyberpunk Horizon 2099",
                IsPublisherFeePaid = false
            };
            await userManager.CreateAsync(endUser, defaultPassword);
            await userManager.AddToRoleAsync(endUser, "User");
        }

        // 3. Seed Sample Games
        if (!await context.Games.AnyAsync())
        {
            var pubId = publisherUser.Id;
            var sampleGames = new List<Game>
            {
                new Game
                {
                    Title = "Cyberpunk Horizon 2099",
                    Description = "An open-world action RPG set in a futuristic neon metropolis where high-tech implants reshape human destiny.",
                    Category = "RPG",
                    Price = 59.99m,
                    CoverUrl = "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80",
                    BannerUrl = "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80",
                    TrailerUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    Status = GameStatus.Approved,
                    AgeRating = "PEGI 18",
                    PublisherId = pubId,
                    PublisherName = "Apex Game Studios",
                    AverageRating = 4.8,
                    ReviewCount = 142,
                    TotalSalesCount = 380,
                    ModNotes = "Approved by Alex ModVanguard. Meets all quality and content compliance guidelines."
                },
                new Game
                {
                    Title = "Elden Realm: Shadow Chronicles",
                    Description = "Journey across a shattered dark fantasy kingdom. Master tactical spellcraft and blade combat against mythical leviathans.",
                    Category = "Action",
                    Price = 49.99m,
                    CoverUrl = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80",
                    BannerUrl = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80",
                    TrailerUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    Status = GameStatus.Approved,
                    AgeRating = "PEGI 16",
                    PublisherId = pubId,
                    PublisherName = "Apex Game Studios",
                    AverageRating = 4.9,
                    ReviewCount = 210,
                    TotalSalesCount = 520,
                    ModNotes = "Approved for PEGI 16 fantasy violence."
                },
                new Game
                {
                    Title = "Stellar Odyssey: Infinite Galaxy",
                    Description = "Command your fleet, mine asteroid belts, and establish interstellar trade routes in this massive space simulation sandbox.",
                    Category = "Strategy",
                    Price = 39.99m,
                    CoverUrl = "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=600&auto=format&fit=crop&q=80",
                    BannerUrl = "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=1200&auto=format&fit=crop&q=80",
                    TrailerUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    Status = GameStatus.Approved,
                    AgeRating = "PEGI 7",
                    PublisherId = pubId,
                    PublisherName = "Apex Game Studios",
                    AverageRating = 4.6,
                    ReviewCount = 89,
                    TotalSalesCount = 240,
                    ModNotes = "Approved for all audiences."
                },
                new Game
                {
                    Title = "Neon Velocity: Drift Protocol",
                    Description = "High-octane arcade racing with dynamic synthwave beats, customizable hover-cars, and intense online tournaments.",
                    Category = "Racing",
                    Price = 24.99m,
                    CoverUrl = "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&auto=format&fit=crop&q=80",
                    BannerUrl = "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&auto=format&fit=crop&q=80",
                    TrailerUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    Status = GameStatus.Approved,
                    AgeRating = "PEGI 3",
                    PublisherId = pubId,
                    PublisherName = "Apex Game Studios",
                    AverageRating = 4.4,
                    ReviewCount = 64,
                    TotalSalesCount = 180,
                    ModNotes = "Approved PEGI 3 suitable for all."
                },
                new Game
                {
                    Title = "Pixel Dungeon Tactics",
                    Description = "Challenging turn-based rogue-like deckbuilder. Craft your deck, uncover legendary relics, and conquer procedurally generated dungeons.",
                    Category = "Indie",
                    Price = 14.99m,
                    CoverUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80",
                    BannerUrl = "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80",
                    TrailerUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    Status = GameStatus.Approved,
                    AgeRating = "PEGI 12",
                    PublisherId = pubId,
                    PublisherName = "Apex Game Studios",
                    AverageRating = 4.7,
                    ReviewCount = 115,
                    TotalSalesCount = 310,
                    ModNotes = "Approved PEGI 12."
                },
                new Game
                {
                    Title = "Mecha Assault: Steel Vanguard",
                    Description = "Pilot customized giant mechs in intense 6v6 tactical arena battles across destructible futuristic cities.",
                    Category = "Action",
                    Price = 34.99m,
                    CoverUrl = "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80",
                    BannerUrl = "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1200&auto=format&fit=crop&q=80",
                    TrailerUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    Status = GameStatus.PendingReview,
                    AgeRating = "PEGI 16",
                    PublisherId = pubId,
                    PublisherName = "Apex Game Studios",
                    AverageRating = 0,
                    ReviewCount = 0,
                    TotalSalesCount = 0,
                    ModNotes = "Pending review by Moderator."
                },
                new Game
                {
                    Title = "Chrono Legends: Time Rift",
                    Description = "Manipulate time to solve mind-bending multi-dimensional puzzles and alter past historical events.",
                    Category = "Indie",
                    Price = 19.99m,
                    CoverUrl = "https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?w=600&auto=format&fit=crop&q=80",
                    BannerUrl = "https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?w=1200&auto=format&fit=crop&q=80",
                    TrailerUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    Status = GameStatus.PendingReview,
                    AgeRating = "PEGI 12",
                    PublisherId = pubId,
                    PublisherName = "Apex Game Studios",
                    AverageRating = 0,
                    ReviewCount = 0,
                    TotalSalesCount = 0,
                    ModNotes = "Submitted by publisher, awaiting Mod approval."
                }
            };

            await context.Games.AddRangeAsync(sampleGames);
            await context.SaveChangesAsync();

            // 4. Seed User Owned Games (User Library)
            var cyberpunkGame = sampleGames.First(g => g.Title == "Cyberpunk Horizon 2099");
            var eldenGame = sampleGames.First(g => g.Title == "Elden Realm: Shadow Chronicles");

            await context.UserGames.AddRangeAsync(
                new UserGame
                {
                    UserId = endUser.Id,
                    GameId = cyberpunkGame.Id,
                    HoursPlayed = 86,
                    LastPlayed = DateTime.UtcNow.AddHours(-2),
                    IsLiked = true
                },
                new UserGame
                {
                    UserId = endUser.Id,
                    GameId = eldenGame.Id,
                    HoursPlayed = 62,
                    LastPlayed = DateTime.UtcNow.AddDays(-1),
                    IsLiked = true
                }
            );

            // 5. Seed Reviews
            await context.GameReviews.AddRangeAsync(
                new GameReview
                {
                    GameId = cyberpunkGame.Id,
                    UserId = endUser.Id,
                    UserName = endUser.FullName,
                    UserAvatar = endUser.AvatarUrl,
                    Rating = 5,
                    Comment = "Absolute masterpiece! Visuals are stunning and performance on WASD platform is buttery smooth.",
                    CreatedAt = DateTime.UtcNow.AddDays(-5)
                },
                new GameReview
                {
                    GameId = eldenGame.Id,
                    UserId = endUser.Id,
                    UserName = endUser.FullName,
                    UserAvatar = endUser.AvatarUrl,
                    Rating = 5,
                    Comment = "Challenging boss fights and rich lore. 10/10 recommended for RPG lovers!",
                    CreatedAt = DateTime.UtcNow.AddDays(-3)
                }
            );

            // 6. Seed Support Tickets
            var sampleTicket = new SupportTicket
            {
                UserId = endUser.Id,
                UserName = endUser.FullName,
                UserEmail = endUser.Email!,
                Subject = "Query regarding wallet balance refund request",
                Status = TicketStatus.Open,
                CreatedAt = DateTime.UtcNow.AddHours(-6),
                UpdatedAt = DateTime.UtcNow.AddHours(-6),
                Messages = new List<TicketMessage>
                {
                    new TicketMessage
                    {
                        SenderId = endUser.Id,
                        SenderName = endUser.FullName,
                        SenderRole = "User",
                        Message = "Hi Support Team, I accidentally purchased a duplicate item in game store. Can I request wallet credit reversal?",
                        SentAt = DateTime.UtcNow.AddHours(-6)
                    }
                }
            };

            await context.SupportTickets.AddAsync(sampleTicket);
            await context.SaveChangesAsync();
        }
    }
}
