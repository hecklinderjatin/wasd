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
[Authorize]
public class PublisherController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly AppDbContext _context;

    public PublisherController(UserManager<ApplicationUser> userManager, AppDbContext context)
    {
        _userManager = userManager;
        _context = context;
    }

    [HttpPost("fee")]
    public async Task<IActionResult> PayPublisherFee()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        if (user.IsPublisherFeePaid)
        {
            return BadRequest(new { message = "Publisher fee is already paid for this account." });
        }

        const decimal feeAmount = 100.00m;
        if (user.WalletBalance < feeAmount)
        {
            return BadRequest(new { message = $"Insufficient wallet balance. Publisher fee is ${feeAmount:F2}." });
        }

        user.WalletBalance -= feeAmount;
        user.IsPublisherFeePaid = true;

        var roles = await _userManager.GetRolesAsync(user);
        if (!roles.Contains("Publisher") && !roles.Contains("Admin"))
        {
            await _userManager.AddToRoleAsync(user, "Publisher");
        }

        await _userManager.UpdateAsync(user);

        return Ok(new
        {
            message = "Publisher fee paid successfully! You are now an authorized Game Publisher.",
            walletBalance = user.WalletBalance,
            isPublisherFeePaid = true
        });
    }

    [HttpPost("games")]
    public async Task<IActionResult> SubmitGame([FromBody] CreateGameDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        if (!user.IsPublisherFeePaid && !User.IsInRole("Admin"))
        {
            return BadRequest(new { message = "You must pay the one-time Publisher Registration Fee before submitting games." });
        }

        var game = new Game
        {
            Title = dto.Title,
            Description = dto.Description,
            Category = dto.Category,
            Price = dto.Price,
            CoverUrl = string.IsNullOrWhiteSpace(dto.CoverUrl) ? "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80" : dto.CoverUrl,
            BannerUrl = string.IsNullOrWhiteSpace(dto.BannerUrl) ? "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80" : dto.BannerUrl,
            TrailerUrl = dto.TrailerUrl,
            Status = GameStatus.PendingReview,
            AgeRating = "PEGI 16",
            PublisherId = user.Id,
            PublisherName = user.FullName,
            ModNotes = "Awaiting review from Moderator queue."
        };

        await _context.Games.AddAsync(game);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = $"Game '{game.Title}' submitted successfully! It is currently pending Moderator approval.",
            game
        });
    }

    [HttpGet("analytics")]
    public async Task<IActionResult> GetPublisherAnalytics()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        var publisherGames = await _context.Games.Where(g => g.PublisherId == userId).ToListAsync();
        var gameIds = publisherGames.Select(g => g.Id).ToList();

        var orderItems = await _context.OrderItems
            .Where(oi => gameIds.Contains(oi.GameId))
            .ToListAsync();

        var totalGross = orderItems.Sum(oi => oi.Price);
        var platformFeeDeducted = totalGross * 0.30m; // 30% platform fee
        var netEarnings = totalGross * 0.70m; // 70% publisher share

        return Ok(new PublisherAnalyticsDto
        {
            TotalGrossSales = totalGross,
            PlatformFeeDeducted = platformFeeDeducted,
            NetEarnings = netEarnings,
            TotalUnitsSold = orderItems.Count,
            TotalPublishedGames = publisherGames.Count,
            IsPublisherFeePaid = user.IsPublisherFeePaid
        });
    }

    [HttpGet("my-games")]
    public async Task<IActionResult> GetMyGames()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var myGames = await _context.Games
            .Where(g => g.PublisherId == userId)
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync();

        return Ok(myGames);
    }
}
