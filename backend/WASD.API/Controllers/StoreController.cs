using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WASD.API.Data;
using WASD.API.DTOs;
using WASD.API.Models;

namespace WASD.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StoreController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public StoreController(AppDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    [HttpGet("games")]
    public async Task<IActionResult> GetCatalog([FromQuery] string? category, [FromQuery] string? search)
    {
        var query = _context.Games.Where(g => g.Status == GameStatus.Approved);

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(g => g.Category.ToLower() == category.ToLower());
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(g => g.Title.ToLower().Contains(search.ToLower()) || g.Description.ToLower().Contains(search.ToLower()));
        }

        var games = await query.OrderByDescending(g => g.AverageRating).ToListAsync();
        return Ok(games);
    }

    [HttpGet("games/{id}")]
    public async Task<IActionResult> GetGameDetails(Guid id)
    {
        var game = await _context.Games.FindAsync(id);
        if (game == null) return NotFound(new { message = "Game not found." });

        var reviews = await _context.GameReviews
            .Where(r => r.GameId == id)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        return Ok(new { game, reviews });
    }

    [Authorize]
    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout([FromBody] CheckoutDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        if (dto.GameIds == null || !dto.GameIds.Any())
        {
            return BadRequest(new { message = "Shopping cart is empty." });
        }

        var gamesToBuy = await _context.Games
            .Where(g => dto.GameIds.Contains(g.Id) && g.Status == GameStatus.Approved)
            .ToListAsync();

        if (!gamesToBuy.Any())
        {
            return BadRequest(new { message = "No valid games selected for purchase." });
        }

        // Check already owned games
        var ownedGameIds = await _context.UserGames
            .Where(ug => ug.UserId == userId)
            .Select(ug => ug.GameId)
            .ToListAsync();

        var newGamesToBuy = gamesToBuy.Where(g => !ownedGameIds.Contains(g.Id)).ToList();
        if (!newGamesToBuy.Any())
        {
            return BadRequest(new { message = "All selected games are already in your WASD library!" });
        }

        var totalAmount = newGamesToBuy.Sum(g => g.Price);

        if (user.WalletBalance < totalAmount)
        {
            return BadRequest(new { message = $"Insufficient wallet balance. Total is ${totalAmount:F2}, your balance is ${user.WalletBalance:F2}." });
        }

        // Calculate 30% platform fee and 70% publisher payout
        var platformFeeCut = Math.Round(totalAmount * 0.30m, 2);
        var publisherPayout = totalAmount - platformFeeCut;

        // Deduct user wallet
        user.WalletBalance -= totalAmount;

        // Create Order
        var order = new Order
        {
            UserId = user.Id,
            UserEmail = user.Email!,
            TotalAmount = totalAmount,
            PlatformFeeCut = platformFeeCut,
            PublisherPayout = publisherPayout,
            OrderDate = DateTime.UtcNow,
            Items = newGamesToBuy.Select(g => new OrderItem
            {
                GameId = g.Id,
                GameTitle = g.Title,
                Price = g.Price,
                PublisherId = g.PublisherId
            }).ToList()
        };

        await _context.Orders.AddAsync(order);

        // Add to User Games Library & update total sales count
        foreach (var game in newGamesToBuy)
        {
            game.TotalSalesCount += 1;
            await _context.UserGames.AddAsync(new UserGame
            {
                UserId = user.Id,
                GameId = game.Id,
                HoursPlayed = 0,
                LastPlayed = null,
                IsLiked = false
            });
        }

        await _userManager.UpdateAsync(user);
        await _context.SaveChangesAsync();

        return Ok(new CheckoutResultDto
        {
            OrderId = order.Id,
            TotalAmount = totalAmount,
            RemainingWalletBalance = user.WalletBalance,
            Message = $"Success! {newGamesToBuy.Count} game(s) added to your library."
        });
    }

    [Authorize]
    [HttpPost("rate")]
    public async Task<IActionResult> RateGame([FromBody] RateGameDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        var game = await _context.Games.FindAsync(dto.GameId);
        if (game == null) return NotFound(new { message = "Game not found." });

        if (dto.Rating < 1 || dto.Rating > 5)
        {
            return BadRequest(new { message = "Rating must be between 1 and 5 stars." });
        }

        // Verify user owns game
        var ownsGame = await _context.UserGames.AnyAsync(ug => ug.UserId == userId && ug.GameId == dto.GameId);
        if (!ownsGame && !User.IsInRole("Admin"))
        {
            return BadRequest(new { message = "You must own this game to write a review." });
        }

        var existingReview = await _context.GameReviews.FirstOrDefaultAsync(r => r.UserId == userId && r.GameId == dto.GameId);
        if (existingReview != null)
        {
            existingReview.Rating = dto.Rating;
            existingReview.Comment = dto.Comment;
            existingReview.CreatedAt = DateTime.UtcNow;
        }
        else
        {
            var review = new GameReview
            {
                GameId = dto.GameId,
                UserId = user.Id,
                UserName = user.FullName,
                UserAvatar = user.AvatarUrl,
                Rating = dto.Rating,
                Comment = dto.Comment,
                CreatedAt = DateTime.UtcNow
            };
            await _context.GameReviews.AddAsync(review);
        }

        await _context.SaveChangesAsync();

        // Recalculate average rating
        var allReviews = await _context.GameReviews.Where(r => r.GameId == dto.GameId).ToListAsync();
        game.ReviewCount = allReviews.Count;
        game.AverageRating = Math.Round(allReviews.Average(r => r.Rating), 1);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Review submitted successfully!",
            averageRating = game.AverageRating,
            reviewCount = game.ReviewCount
        });
    }
}
