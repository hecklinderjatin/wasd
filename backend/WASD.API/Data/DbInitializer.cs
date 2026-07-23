using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using WASD.API.Models;

namespace WASD.API.Data;

public static class DbInitializer
{
    private const string DefaultPassword = "Password123!";

    public static async Task SeedDataAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

        await context.Database.EnsureCreatedAsync();

        // ------------------------------------------------------------------
        // 0. WIPE existing domain data so we can refill with fresh relations
        // ------------------------------------------------------------------
        context.OrderItems.RemoveRange(context.OrderItems);
        context.Orders.RemoveRange(context.Orders);
        context.GameReviews.RemoveRange(context.GameReviews);
        context.UserGames.RemoveRange(context.UserGames);
        context.TicketMessages.RemoveRange(context.TicketMessages);
        context.SupportTickets.RemoveRange(context.SupportTickets);
        context.Games.RemoveRange(context.Games);
        await context.SaveChangesAsync();

        // Remove all existing (seeded/registered) users so we start clean
        foreach (var existing in userManager.Users.ToList())
        {
            await userManager.DeleteAsync(existing);
        }

        // ------------------------------------------------------------------
        // 1. Roles
        // ------------------------------------------------------------------
        string[] roleNames = { "Admin", "Mod", "Publisher", "CustomerCare", "User" };
        foreach (var roleName in roleNames)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
                await roleManager.CreateAsync(new IdentityRole(roleName));
        }

        // ==================================================================
        // 2. ADMIN (1)
        // ==================================================================
        var admin = await CreateUser(userManager, "Admin",
            email: "admin@wasd.com",
            fullName: "Rohan Mehta",
            bio: "Chief Platform Operations Administrator",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
            wallet: 0m);

        // ==================================================================
        // 3. MODERATORS (2)
        // ==================================================================
        var mod1 = await CreateUser(userManager, "Mod",
            email: "priya.mod@wasd.com",
            fullName: "Priya Nair",
            bio: "Lead Content Approver & Age-Rating Specialist",
            avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
            wallet: 0m);

        var mod2 = await CreateUser(userManager, "Mod",
            email: "arjun.mod@wasd.com",
            fullName: "Arjun Iyer",
            bio: "Content Safety & Compliance Moderator",
            avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
            wallet: 0m);

        // ==================================================================
        // 4. CUSTOMER CARE (2)
        // ==================================================================
        var care1 = await CreateUser(userManager, "CustomerCare",
            email: "sneha.care@wasd.com",
            fullName: "Sneha Kapoor",
            bio: "WASD Customer Satisfaction Specialist",
            avatar: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150&auto=format&fit=crop&q=80",
            wallet: 0m);

        var care2 = await CreateUser(userManager, "CustomerCare",
            email: "vikram.care@wasd.com",
            fullName: "Vikram Rao",
            bio: "Billing & Refunds Support Associate",
            avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
            wallet: 0m);

        // ==================================================================
        // 5. PUBLISHERS (5) — studios
        // ==================================================================
        var pub1 = await CreateUser(userManager, "Publisher",
            email: "studio@apexgames.com", fullName: "Apex Game Studios",
            bio: "Independent AAA & indie game creator based in Bengaluru.",
            avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80",
            wallet: 8420.00m, publisherFeePaid: true);

        var pub2 = await CreateUser(userManager, "Publisher",
            email: "hello@nebulaforge.com", fullName: "NebulaForge Interactive",
            bio: "Sci-fi and strategy specialists. Building worlds beyond the stars.",
            avatar: "https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=150&auto=format&fit=crop&q=80",
            wallet: 5130.00m, publisherFeePaid: true);

        var pub3 = await CreateUser(userManager, "Publisher",
            email: "team@pixelmonk.com", fullName: "PixelMonk Studios",
            bio: "Hand-crafted pixel-art indies with heart.",
            avatar: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=150&auto=format&fit=crop&q=80",
            wallet: 2260.00m, publisherFeePaid: true);

        var pub4 = await CreateUser(userManager, "Publisher",
            email: "contact@ironcladgames.com", fullName: "Ironclad Games",
            bio: "Hardcore action and mecha combat experiences.",
            avatar: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=150&auto=format&fit=crop&q=80",
            wallet: 3980.00m, publisherFeePaid: true);

        var pub5 = await CreateUser(userManager, "Publisher",
            email: "studio@lumenplay.com", fullName: "LumenPlay Interactive",
            bio: "Cozy, atmospheric, and narrative-driven games.",
            avatar: "https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?w=150&auto=format&fit=crop&q=80",
            wallet: 1740.00m, publisherFeePaid: true);

        // ==================================================================
        // 6. GAMERS (5)
        // ==================================================================
        var gamer1 = await CreateUser(userManager, "User",
            email: "aarav.gamer@wasd.com", fullName: "Aarav Sharma",
            bio: "Hardcore RPG & soulslike grinder.",
            avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80",
            wallet: 220.50m, hours: 312, lastGame: "Cyberpunk Horizon 2099");

        var gamer2 = await CreateUser(userManager, "User",
            email: "diya.gamer@wasd.com", fullName: "Diya Patel",
            bio: "Cozy games and story-rich adventures fan.",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
            wallet: 90.00m, hours: 128, lastGame: "Lanterns of Yara");

        var gamer3 = await CreateUser(userManager, "User",
            email: "kabir.gamer@wasd.com", fullName: "Kabir Singh",
            bio: "Competitive FPS and racing enthusiast.",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
            wallet: 45.75m, hours: 204, lastGame: "Neon Velocity: Drift Protocol");

        var gamer4 = await CreateUser(userManager, "User",
            email: "ananya.gamer@wasd.com", fullName: "Ananya Reddy",
            bio: "Strategy and simulation min-maxer.",
            avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
            wallet: 610.00m, hours: 421, lastGame: "Stellar Odyssey: Infinite Galaxy");

        var gamer5 = await CreateUser(userManager, "User",
            email: "ishaan.gamer@wasd.com", fullName: "Ishaan Gupta",
            bio: "Indie explorer, roguelike deckbuilder addict.",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
            wallet: 15.00m, hours: 76, lastGame: "Pixel Dungeon Tactics");

        // ==================================================================
        // 7. GAMES (each publisher: 2-4 titles, mix of statuses)
        // ==================================================================
        var games = new List<Game>();

        // --- Apex Game Studios (4 games) ---
        games.Add(MakeGame("Cyberpunk Horizon 2099",
            "An open-world action RPG set in a neon megacity where cybernetic implants reshape human destiny.",
            "RPG", 3799m, "PEGI 18", pub1, GameStatus.Approved, mod1.FullName,
            "Approved by Priya Nair. Meets content and quality guidelines.", 4.8, 142, 380,
            "photo-1542751371-adc38448a05e"));
        games.Add(MakeGame("Elden Realm: Shadow Chronicles",
            "Journey across a shattered dark-fantasy kingdom, mastering tactical spellcraft and blade combat.",
            "Action", 2999m, "PEGI 16", pub1, GameStatus.Approved, mod1.FullName,
            "Approved for PEGI 16 fantasy violence.", 4.9, 210, 520,
            "photo-1518709268805-4e9042af9f23"));
        games.Add(MakeGame("Mecha Assault: Steel Vanguard",
            "Pilot customised giant mechs in 6v6 tactical arena battles across destructible cities.",
            "Action", 2499m, "PEGI 16", pub1, GameStatus.PendingReview, null,
            "Submitted by publisher, awaiting Mod approval.", 0, 0, 0,
            "photo-1607604276583-eef5d076aa5f"));
        games.Add(MakeGame("Apex Arena: Rift Wars",
            "Fast-paced hero shooter with destructible arenas and ranked seasons.",
            "Action", 1999m, "PEGI 16", pub1, GameStatus.Rejected, mod2.FullName,
            "Rejected: server-side crash on match start. Resubmit after stability fixes.", 0, 0, 0,
            "photo-1552820728-8b83bb6b773f"));

        // --- NebulaForge Interactive (3 games) ---
        games.Add(MakeGame("Stellar Odyssey: Infinite Galaxy",
            "Command your fleet, mine asteroid belts, and build interstellar trade routes.",
            "Strategy", 3299m, "PEGI 7", pub2, GameStatus.Approved, mod2.FullName,
            "Approved for all audiences.", 4.6, 89, 240,
            "photo-1614728894747-a83421e2b9c9"));
        games.Add(MakeGame("Quantum Siege",
            "Real-time strategy with time-manipulation mechanics and asymmetric factions.",
            "Strategy", 2799m, "PEGI 12", pub2, GameStatus.Approved, mod1.FullName,
            "Approved PEGI 12.", 4.5, 61, 155,
            "photo-1451187580459-43490279c0fa"));
        games.Add(MakeGame("Void Frontier",
            "Survival sim on a hostile alien world. Terraform, defend, and expand.",
            "Simulation", 2299m, "PEGI 12", pub2, GameStatus.PendingReview, null,
            "Awaiting mod review of survival difficulty balance.", 0, 0, 0,
            "photo-1462331940025-496dfbfc7564"));

        // --- PixelMonk Studios (2 games) ---
        games.Add(MakeGame("Pixel Dungeon Tactics",
            "Turn-based rogue-like deckbuilder. Craft your deck and conquer procedural dungeons.",
            "Indie", 1299m, "PEGI 12", pub3, GameStatus.Approved, mod1.FullName,
            "Approved PEGI 12.", 4.7, 115, 310,
            "photo-1550745165-9bc0b252726f"));
        games.Add(MakeGame("Chrono Legends: Time Rift",
            "Manipulate time to solve mind-bending multi-dimensional puzzles.",
            "Indie", 1599m, "PEGI 12", pub3, GameStatus.PendingReview, null,
            "Submitted, pending Mod approval.", 0, 0, 0,
            "photo-1579373903781-fd5c0c30c4cd"));

        // --- Ironclad Games (3 games) ---
        games.Add(MakeGame("Neon Velocity: Drift Protocol",
            "High-octane arcade racing with synthwave beats and customisable hover-cars.",
            "Racing", 1899m, "PEGI 3", pub4, GameStatus.Approved, mod2.FullName,
            "Approved PEGI 3, suitable for all.", 4.4, 64, 180,
            "photo-1511512578047-dfb367046420"));
        games.Add(MakeGame("Ironblood Gauntlet",
            "Brutal boss-rush action with weighty melee combat.",
            "Action", 2199m, "PEGI 18", pub4, GameStatus.Approved, mod1.FullName,
            "Approved PEGI 18 for intense violence.", 4.6, 98, 205,
            "photo-1493711662062-fa541adb3fc8"));
        games.Add(MakeGame("Titan Breach",
            "Co-op mech defence against colossal kaiju.",
            "Action", 2599m, "PEGI 16", pub4, GameStatus.Rejected, mod2.FullName,
            "Rejected: incomplete localisation and placeholder audio assets.", 0, 0, 0,
            "photo-1560253023-3ec5d502959f"));

        // --- LumenPlay Interactive (2 games) ---
        games.Add(MakeGame("Lanterns of Yara",
            "A cozy narrative adventure about rebuilding a village of lantern-keepers.",
            "Adventure", 1499m, "PEGI 7", pub5, GameStatus.Approved, mod1.FullName,
            "Approved PEGI 7. Wholesome and well-crafted.", 4.9, 176, 420,
            "photo-1441974231531-c6227db76b6e"));
        games.Add(MakeGame("Tidewalker",
            "Explore a hand-painted island as the sea reveals its secrets.",
            "Adventure", 1799m, "PEGI 7", pub5, GameStatus.PendingReview, null,
            "Awaiting review of accessibility options.", 0, 0, 0,
            "photo-1505142468610-359e7d316be0"));

        await context.Games.AddRangeAsync(games);
        await context.SaveChangesAsync();

        // Convenience lookups
        Game G(string title) => games.First(g => g.Title == title);

        // ==================================================================
        // 8. USER LIBRARIES (owned games)
        // ==================================================================
        var libraries = new List<UserGame>
        {
            // Aarav — RPG grinder
            Own(gamer1, G("Cyberpunk Horizon 2099"), 146, -2, true),
            Own(gamer1, G("Elden Realm: Shadow Chronicles"), 92, -1, true),
            Own(gamer1, G("Ironblood Gauntlet"), 41, -6, false),
            // Diya — cozy/story
            Own(gamer2, G("Lanterns of Yara"), 63, -3, true),
            Own(gamer2, G("Chrono Legends: Time Rift"), 12, -10, false),
            // Kabir — FPS/racing
            Own(gamer3, G("Neon Velocity: Drift Protocol"), 88, -1, true),
            Own(gamer3, G("Apex Arena: Rift Wars"), 5, -30, false),
            // Ananya — strategy
            Own(gamer4, G("Stellar Odyssey: Infinite Galaxy"), 210, -4, true),
            Own(gamer4, G("Quantum Siege"), 74, -2, true),
            Own(gamer4, G("Cyberpunk Horizon 2099"), 33, -14, false),
            // Ishaan — indies
            Own(gamer5, G("Pixel Dungeon Tactics"), 51, -1, true),
            Own(gamer5, G("Lanterns of Yara"), 19, -7, false),
        };
        await context.UserGames.AddRangeAsync(libraries);

        // ==================================================================
        // 9. REVIEWS
        // ==================================================================
        var reviews = new List<GameReview>
        {
            Review(G("Cyberpunk Horizon 2099"), gamer1, 5, "Absolute masterpiece. Visuals are stunning and it runs buttery smooth.", -5),
            Review(G("Cyberpunk Horizon 2099"), gamer4, 4, "Great world, a few bugs in the late game but worth it.", -2),
            Review(G("Elden Realm: Shadow Chronicles"), gamer1, 5, "Challenging bosses and rich lore. 10/10 for RPG fans.", -3),
            Review(G("Stellar Odyssey: Infinite Galaxy"), gamer4, 5, "Best space 4X in years. Sank 200 hours already.", -8),
            Review(G("Neon Velocity: Drift Protocol"), gamer3, 4, "Soundtrack slaps. Drifting feels amazing on controller.", -1),
            Review(G("Lanterns of Yara"), gamer2, 5, "So cozy and heartfelt. Cried a little, no regrets.", -4),
            Review(G("Pixel Dungeon Tactics"), gamer5, 5, "Endlessly replayable. The deckbuilding is razor-sharp.", -6),
        };
        await context.GameReviews.AddRangeAsync(reviews);

        // ==================================================================
        // 10. SUPPORT TICKETS (linked to gamers + assigned to care staff)
        // ==================================================================
        var tickets = new List<SupportTicket>
        {
            new SupportTicket
            {
                UserId = gamer1.Id, UserName = gamer1.FullName, UserEmail = gamer1.Email!,
                Subject = "Duplicate purchase — refund request", GameTitle = "Ironblood Gauntlet",
                Category = "Refund Request", Priority = "High",
                AssignedAgentId = care2.Id, AssignedAgentName = care2.FullName,
                Status = TicketStatus.InProgress,
                CreatedAt = DateTime.UtcNow.AddDays(-2), UpdatedAt = DateTime.UtcNow.AddHours(-5),
                Messages = new List<TicketMessage>
                {
                    Msg(gamer1, "User", "I accidentally bought Ironblood Gauntlet twice. Can I get a wallet reversal for one?", -2, TimeUnit.Days),
                    Msg(care2, "CustomerCare", "Hi Aarav, confirmed the duplicate order. Processing a wallet credit of ₹2,199 now.", -5, TimeUnit.Hours),
                }
            },
            new SupportTicket
            {
                UserId = gamer3.Id, UserName = gamer3.FullName, UserEmail = gamer3.Email!,
                Subject = "Game crashes on launch", GameTitle = "Apex Arena: Rift Wars",
                Category = "Technical Issue", Priority = "Urgent",
                AssignedAgentId = care1.Id, AssignedAgentName = care1.FullName,
                Status = TicketStatus.Open,
                CreatedAt = DateTime.UtcNow.AddHours(-6), UpdatedAt = DateTime.UtcNow.AddHours(-6),
                Messages = new List<TicketMessage>
                {
                    Msg(gamer3, "User", "Apex Arena crashes to desktop the moment a match starts. Reinstalled twice.", -6, TimeUnit.Hours),
                }
            },
            new SupportTicket
            {
                UserId = gamer2.Id, UserName = gamer2.FullName, UserEmail = gamer2.Email!,
                Subject = "Wallet recharge not reflecting", GameTitle = "",
                Category = "Billing Issue", Priority = "Medium",
                AssignedAgentId = care2.Id, AssignedAgentName = care2.FullName,
                Status = TicketStatus.Resolved,
                CreatedAt = DateTime.UtcNow.AddDays(-6), UpdatedAt = DateTime.UtcNow.AddDays(-5),
                Messages = new List<TicketMessage>
                {
                    Msg(gamer2, "User", "I recharged ₹500 but my balance didn't update.", -6, TimeUnit.Days),
                    Msg(care2, "CustomerCare", "Synced your payment — ₹500 has been credited. Apologies for the delay!", -5, TimeUnit.Days),
                    Msg(gamer2, "User", "Got it, thank you!", -5, TimeUnit.Days),
                }
            },
        };
        await context.SupportTickets.AddRangeAsync(tickets);

        await context.SaveChangesAsync();
    }

    // ---------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------
    private static async Task<ApplicationUser> CreateUser(
        UserManager<ApplicationUser> userManager, string role,
        string email, string fullName, string bio, string avatar,
        decimal wallet, bool publisherFeePaid = false,
        int hours = 0, string lastGame = "None")
    {
        var user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            FullName = fullName,
            Bio = bio,
            AvatarUrl = avatar,
            EmailConfirmed = true,
            WalletBalance = wallet,
            IsPublisherFeePaid = publisherFeePaid,
            HoursPlayedTotal = hours,
            LastPlayedGameTitle = lastGame
        };
        await userManager.CreateAsync(user, DefaultPassword);
        await userManager.AddToRoleAsync(user, role);
        return user;
    }

    private static Game MakeGame(
        string title, string desc, string category, decimal price, string ageRating,
        ApplicationUser publisher, GameStatus status, string? approverName, string? modNotes,
        double avgRating, int reviewCount, int sales, string unsplashId)
    {
        return new Game
        {
            Title = title,
            Description = desc,
            Category = category,
            Price = price,
            AgeRating = ageRating,
            PublisherId = publisher.Id,
            PublisherName = publisher.FullName,
            Status = status,
            ModNotes = modNotes,
            AverageRating = avgRating,
            ReviewCount = reviewCount,
            TotalSalesCount = sales,
            CoverUrl = $"https://images.unsplash.com/{unsplashId}?w=600&auto=format&fit=crop&q=80",
            BannerUrl = $"https://images.unsplash.com/{unsplashId}?w=1200&auto=format&fit=crop&q=80",
            CreatedAt = DateTime.UtcNow.AddDays(-Random.Shared.Next(5, 120))
        };
    }

    private static UserGame Own(ApplicationUser user, Game game, int hours, int lastPlayedDaysAgo, bool liked)
    {
        return new UserGame
        {
            UserId = user.Id,
            GameId = game.Id,
            HoursPlayed = hours,
            LastPlayed = DateTime.UtcNow.AddDays(lastPlayedDaysAgo),
            IsLiked = liked,
            PurchaseDate = DateTime.UtcNow.AddDays(lastPlayedDaysAgo - Random.Shared.Next(1, 30))
        };
    }

    private static GameReview Review(Game game, ApplicationUser user, int rating, string comment, int daysAgo)
    {
        return new GameReview
        {
            GameId = game.Id,
            UserId = user.Id,
            UserName = user.FullName,
            UserAvatar = user.AvatarUrl,
            Rating = rating,
            Comment = comment,
            CreatedAt = DateTime.UtcNow.AddDays(daysAgo)
        };
    }

    private enum TimeUnit { Hours, Days }

    private static TicketMessage Msg(ApplicationUser sender, string role, string message, int ago, TimeUnit unit)
    {
        var sentAt = unit == TimeUnit.Days
            ? DateTime.UtcNow.AddDays(ago)
            : DateTime.UtcNow.AddHours(ago);
        return new TicketMessage
        {
            SenderId = sender.Id,
            SenderName = sender.FullName,
            SenderRole = role,
            Message = message,
            SentAt = sentAt
        };
    }
}
