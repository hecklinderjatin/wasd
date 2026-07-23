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
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly AppDbContext _context;

    public AdminController(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        AppDbContext context)
    {
        _userManager = userManager;
        _roleManager = roleManager;
        _context = context;
    }

    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _userManager.Users.ToListAsync();
        var userDtos = new List<UserManageDto>();

        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);
            userDtos.Add(new UserManageDto
            {
                Id = user.Id,
                Email = user.Email!,
                FullName = user.FullName,
                Role = roles.FirstOrDefault() ?? "User",
                WalletBalance = user.WalletBalance,
                IsActive = user.IsActive,
                IsPublisherFeePaid = user.IsPublisherFeePaid,
                CreatedAt = user.CreatedAt
            });
        }

        return Ok(userDtos);
    }

    [HttpPut("users/{id}/role")]
    public async Task<IActionResult> ChangeUserRole(string id, [FromBody] ChangeRoleDto dto)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user == null) return NotFound(new { message = "User not found." });

        if (!await _roleManager.RoleExistsAsync(dto.NewRole))
        {
            return BadRequest(new { message = $"Role '{dto.NewRole}' does not exist." });
        }

        var currentRoles = await _userManager.GetRolesAsync(user);
        await _userManager.RemoveFromRolesAsync(user, currentRoles);
        await _userManager.AddToRoleAsync(user, dto.NewRole);

        if (dto.NewRole.Equals("Publisher", StringComparison.OrdinalIgnoreCase))
        {
            user.IsPublisherFeePaid = true;
            await _userManager.UpdateAsync(user);
        }

        return Ok(new { message = $"User {user.Email} role updated to {dto.NewRole}." });
    }

    [HttpPut("users/{id}/status")]
    public async Task<IActionResult> ToggleUserStatus(string id, [FromBody] ChangeStatusDto dto)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user == null) return NotFound(new { message = "User not found." });

        user.IsActive = dto.IsActive;
        await _userManager.UpdateAsync(user);

        return Ok(new { message = $"User {user.Email} status set to {(user.IsActive ? "Active" : "Locked")}." });
    }

    [HttpDelete("users/{id}")]
    public async Task<IActionResult> DeleteUser(string id)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user == null) return NotFound(new { message = "User not found." });

        var callerId = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (callerId == id)
        {
            return BadRequest(new { message = "You cannot delete your own admin account." });
        }

        // Clean up related data owned by this user
        _context.UserGames.RemoveRange(_context.UserGames.Where(ug => ug.UserId == id));
        _context.GameReviews.RemoveRange(_context.GameReviews.Where(r => r.UserId == id));
        _context.SupportTickets.RemoveRange(_context.SupportTickets.Where(t => t.UserId == id));
        await _context.SaveChangesAsync();

        var result = await _userManager.DeleteAsync(user);
        if (!result.Succeeded)
        {
            return BadRequest(new { errors = result.Errors.Select(e => e.Description) });
        }

        return Ok(new { message = $"User {user.Email} has been permanently deleted." });
    }

    [HttpGet("metrics")]
    public async Task<IActionResult> GetPlatformMetrics()
    {
        var orders = await _context.Orders.ToListAsync();
        var totalGrossSales = orders.Sum(o => o.TotalAmount);
        var totalPlatformFeeCut = orders.Sum(o => o.PlatformFeeCut);
        var totalPublisherPayouts = orders.Sum(o => o.PublisherPayout);

        var totalUsers = await _userManager.Users.CountAsync();
        var totalPublishers = await _context.Users.CountAsync(u => u.IsPublisherFeePaid);

        var totalGamesApproved = await _context.Games.CountAsync(g => g.Status == GameStatus.Approved);
        var totalGamesPending = await _context.Games.CountAsync(g => g.Status == GameStatus.PendingReview);
        var totalTicketsOpen = await _context.SupportTickets.CountAsync(t => t.Status == TicketStatus.Open || t.Status == TicketStatus.InProgress);

        return Ok(new PlatformMetricsDto
        {
            TotalPlatformRevenue = totalPlatformFeeCut,
            TotalGrossSales = totalGrossSales,
            TotalPublisherPayouts = totalPublisherPayouts,
            TotalUsersCount = totalUsers,
            TotalPublishersCount = totalPublishers,
            TotalGamesApprovedCount = totalGamesApproved,
            TotalGamesPendingCount = totalGamesPending,
            TotalTicketsOpenCount = totalTicketsOpen
        });
    }
}
