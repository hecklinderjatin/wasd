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
public class SupportController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public SupportController(AppDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    [HttpGet("tickets")]
    public async Task<IActionResult> GetTickets()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var isSupportOrAdmin = User.IsInRole("Admin") || User.IsInRole("CustomerCare");

        var query = _context.SupportTickets.Include(t => t.Messages).AsQueryable();

        if (!isSupportOrAdmin)
        {
            query = query.Where(t => t.UserId == userId);
        }

        var tickets = await query.OrderByDescending(t => t.UpdatedAt).ToListAsync();
        return Ok(tickets);
    }

    [HttpPost("tickets")]
    public async Task<IActionResult> CreateTicket([FromBody] CreateTicketDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        // Auto-assign to an active Customer Care agent if available
        var customerCareUsers = await _userManager.GetUsersInRoleAsync("CustomerCare");
        var assignedAgent = customerCareUsers.FirstOrDefault();
        var agentId = assignedAgent?.Id ?? "cc-agent-default";
        var agentName = assignedAgent?.FullName ?? "Support Agent (CC-AGENT-09)";

        var ticket = new SupportTicket
        {
            UserId = user.Id,
            UserName = user.FullName,
            UserEmail = user.Email!,
            Subject = string.IsNullOrWhiteSpace(dto.GameTitle) ? dto.Subject : $"[{dto.GameTitle}] {dto.Subject}",
            GameTitle = dto.GameTitle ?? string.Empty,
            Category = string.IsNullOrWhiteSpace(dto.Category) ? "General Complaint" : dto.Category,
            Priority = string.IsNullOrWhiteSpace(dto.Priority) ? "Medium" : dto.Priority,
            AssignedAgentId = agentId,
            AssignedAgentName = agentName,
            Status = TicketStatus.Open,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
            Messages = new List<TicketMessage>
            {
                new TicketMessage
                {
                    SenderId = user.Id,
                    SenderName = user.FullName,
                    SenderRole = "User",
                    Message = dto.InitialMessage,
                    SentAt = DateTime.UtcNow
                }
            }
        };

        await _context.SupportTickets.AddAsync(ticket);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Support ticket submitted successfully.", ticket });
    }

    [HttpPost("respond")]
    public async Task<IActionResult> ReplyToTicket([FromBody] ReplyTicketDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        var ticket = await _context.SupportTickets.Include(t => t.Messages).FirstOrDefaultAsync(t => t.Id == dto.TicketId);
        if (ticket == null) return NotFound(new { message = "Ticket not found." });

        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault() ?? "User";

        ticket.Messages.Add(new TicketMessage
        {
            TicketId = ticket.Id,
            SenderId = user.Id,
            SenderName = user.FullName,
            SenderRole = primaryRole,
            Message = dto.Message,
            SentAt = DateTime.UtcNow
        });

        ticket.UpdatedAt = DateTime.UtcNow;
        if (primaryRole == "CustomerCare" || primaryRole == "Admin")
        {
            ticket.Status = TicketStatus.InProgress;
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Reply added.", ticket });
    }

    [Authorize(Roles = "Admin,CustomerCare")]
    [HttpPut("status")]
    public async Task<IActionResult> UpdateTicketStatus([FromBody] UpdateTicketStatusDto dto)
    {
        var ticket = await _context.SupportTickets.FindAsync(dto.TicketId);
        if (ticket == null) return NotFound(new { message = "Ticket not found." });

        if (Enum.TryParse<TicketStatus>(dto.Status, true, out var newStatus))
        {
            ticket.Status = newStatus;
        }

        // Process refund credit if specified by Customer Care
        if (dto.WalletCreditAdjustment > 0)
        {
            var ticketUser = await _userManager.FindByIdAsync(ticket.UserId);
            if (ticketUser != null)
            {
                ticketUser.WalletBalance += dto.WalletCreditAdjustment;
                await _userManager.UpdateAsync(ticketUser);
            }
        }

        ticket.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Ticket status updated to {ticket.Status}.", ticket });
    }
}
