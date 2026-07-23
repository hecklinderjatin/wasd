using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WASD.API.Data;
using WASD.API.Models;

namespace WASD.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public ProfileController(AppDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    [HttpGet("library")]
    public async Task<IActionResult> GetUserLibrary()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var userGames = await _context.UserGames
            .Include(ug => ug.Game)
            .Where(ug => ug.UserId == userId)
            .OrderByDescending(ug => ug.LastPlayed ?? ug.PurchaseDate)
            .ToListAsync();

        return Ok(userGames);
    }

    [HttpPost("play/{gameId}")]
    public async Task<IActionResult> SimulatePlayGame(Guid gameId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        var userGame = await _context.UserGames
            .Include(ug => ug.Game)
            .FirstOrDefaultAsync(ug => ug.UserId == userId && ug.GameId == gameId);

        if (userGame == null)
        {
            return BadRequest(new { message = "Game is not in your WASD library." });
        }

        // Simulate playing for 2 hours
        userGame.HoursPlayed += 2;
        userGame.LastPlayed = DateTime.UtcNow;

        user.HoursPlayedTotal += 2;
        user.LastPlayedGameTitle = userGame.Game?.Title ?? "Unknown Game";

        await _userManager.UpdateAsync(user);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = $"Simulated 2 hours of gameplay for {userGame.Game?.Title}!",
            hoursPlayedGame = userGame.HoursPlayed,
            totalHoursPlayed = user.HoursPlayedTotal,
            lastPlayedGameTitle = user.LastPlayedGameTitle
        });
    }

    [HttpDelete]
    public async Task<IActionResult> DeleteMyAccount()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound(new { message = "Account not found." });

        // Clean up related data owned by this user
        var userGames = _context.UserGames.Where(ug => ug.UserId == userId);
        _context.UserGames.RemoveRange(userGames);

        var reviews = _context.GameReviews.Where(r => r.UserId == userId);
        _context.GameReviews.RemoveRange(reviews);

        var tickets = _context.SupportTickets.Where(t => t.UserId == userId);
        _context.SupportTickets.RemoveRange(tickets);

        await _context.SaveChangesAsync();

        var result = await _userManager.DeleteAsync(user);
        if (!result.Succeeded)
        {
            return BadRequest(new { errors = result.Errors.Select(e => e.Description) });
        }

        return Ok(new { message = "Your WASD account has been permanently deleted." });
    }

    [HttpPost("like/{gameId}")]
    public async Task<IActionResult> ToggleLike(Guid gameId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var userGame = await _context.UserGames
            .FirstOrDefaultAsync(ug => ug.UserId == userId && ug.GameId == gameId);

        if (userGame == null) return NotFound(new { message = "Game not found in library." });

        userGame.IsLiked = !userGame.IsLiked;
        await _context.SaveChangesAsync();

        return Ok(new { message = userGame.IsLiked ? "Game added to Liked Games!" : "Game removed from Liked Games.", isLiked = userGame.IsLiked });
    }
}
