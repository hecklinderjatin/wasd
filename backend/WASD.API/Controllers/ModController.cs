using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WASD.API.Data;
using WASD.API.DTOs;
using WASD.API.Models;

namespace WASD.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Mod")]
public class ModController : ControllerBase
{
    private readonly AppDbContext _context;

    public ModController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("queue")]
    public async Task<IActionResult> GetReviewQueue()
    {
        var pendingGames = await _context.Games
            .Where(g => g.Status == GameStatus.PendingReview)
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync();

        return Ok(pendingGames);
    }

    [HttpPost("review")]
    public async Task<IActionResult> ReviewGame([FromBody] ModReviewDto dto)
    {
        var game = await _context.Games.FindAsync(dto.GameId);
        if (game == null) return NotFound(new { message = "Game not found." });

        game.Status = dto.IsApproved ? GameStatus.Approved : GameStatus.Rejected;
        game.AgeRating = dto.AgeRating;
        game.ModNotes = dto.ModNotes;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = $"Game '{game.Title}' review completed. Status: {game.Status}, Age Rating: {game.AgeRating}.",
            game
        });
    }
}
