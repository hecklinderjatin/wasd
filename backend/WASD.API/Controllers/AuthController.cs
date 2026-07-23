using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using WASD.API.DTOs;
using WASD.API.Models;

namespace WASD.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly IConfiguration _configuration;

    public AuthController(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        IConfiguration configuration)
    {
        _userManager = userManager;
        _roleManager = roleManager;
        _configuration = configuration;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email);
        if (user == null || !await _userManager.CheckPasswordAsync(user, dto.Password))
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        if (!user.IsActive)
        {
            return BadRequest(new { message = "Account is locked or deactivated by Administrator." });
        }

        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault() ?? "User";
        var token = GenerateJwtToken(user, primaryRole);

        return Ok(new AuthResponseDto
        {
            Token = token,
            UserId = user.Id,
            Email = user.Email!,
            FullName = user.FullName,
            Role = primaryRole,
            AvatarUrl = user.AvatarUrl,
            WalletBalance = user.WalletBalance,
            IsPublisherFeePaid = user.IsPublisherFeePaid
        });
    }

    [HttpPost("quick-login/{role}")]
    public async Task<IActionResult> QuickLogin(string role)
    {
        var roleEmailMap = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { "admin", "admin@wasd.com" },
            { "mod", "mod@wasd.com" },
            { "publisher", "publisher@wasd.com" },
            { "customercare", "support@wasd.com" },
            { "support", "support@wasd.com" },
            { "user", "user@wasd.com" }
        };

        if (!roleEmailMap.TryGetValue(role, out var targetEmail))
        {
            return BadRequest(new { message = $"Invalid quick login role '{role}'." });
        }

        var user = await _userManager.FindByEmailAsync(targetEmail);
        if (user == null)
        {
            return NotFound(new { message = $"Demo account for role {role} not found." });
        }

        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault() ?? "User";
        var token = GenerateJwtToken(user, primaryRole);

        return Ok(new AuthResponseDto
        {
            Token = token,
            UserId = user.Id,
            Email = user.Email!,
            FullName = user.FullName,
            Role = primaryRole,
            AvatarUrl = user.AvatarUrl,
            WalletBalance = user.WalletBalance,
            IsPublisherFeePaid = user.IsPublisherFeePaid
        });
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        var existing = await _userManager.FindByEmailAsync(dto.Email);
        if (existing != null)
        {
            return BadRequest(new { message = "Email is already registered." });
        }

        // Validate target role
        var allowedRoles = new[] { "User", "Publisher", "Mod", "CustomerCare", "Admin" };
        var targetRole = allowedRoles.FirstOrDefault(r => r.Equals(dto.Role, StringComparison.OrdinalIgnoreCase)) ?? "User";

        // If Publisher, use StudioName if provided
        var displayName = !string.IsNullOrWhiteSpace(dto.StudioName) && targetRole == "Publisher"
            ? dto.StudioName
            : (string.IsNullOrWhiteSpace(dto.FullName) ? dto.Email : dto.FullName);

        // Security key verification for staff/admin roles (allows 'WASD2026' or demo fallback)
        if (targetRole == "Admin" && !string.IsNullOrWhiteSpace(dto.SecurityKey) && dto.SecurityKey != "ADMIN2026" && dto.SecurityKey != "WASD2026")
        {
            return BadRequest(new { message = "Invalid Admin Master Security Key." });
        }

        decimal initialWallet = targetRole switch
        {
            "Publisher" => 1000.00m,
            "User" => 100.00m,
            _ => 0.00m
        };

        var user = new ApplicationUser
        {
            UserName = dto.Email,
            Email = dto.Email,
            FullName = displayName,
            AvatarUrl = "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80",
            Bio = $"Registered as {targetRole}",
            WalletBalance = initialWallet,
            IsPublisherFeePaid = targetRole == "Publisher"
        };

        var result = await _userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded)
        {
            return BadRequest(new { errors = result.Errors.Select(e => e.Description) });
        }

        if (!await _roleManager.RoleExistsAsync(targetRole))
        {
            await _roleManager.CreateAsync(new IdentityRole(targetRole));
        }

        await _userManager.AddToRoleAsync(user, targetRole);
        var token = GenerateJwtToken(user, targetRole);

        return Ok(new AuthResponseDto
        {
            Token = token,
            UserId = user.Id,
            Email = user.Email!,
            FullName = user.FullName,
            Role = targetRole,
            AvatarUrl = user.AvatarUrl,
            WalletBalance = user.WalletBalance,
            IsPublisherFeePaid = user.IsPublisherFeePaid
        });
    }

    [Authorize]
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null) return NotFound();

        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault() ?? "User";

        return Ok(new UserProfileDto
        {
            UserId = user.Id,
            Email = user.Email!,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            Bio = user.Bio,
            Role = primaryRole,
            WalletBalance = user.WalletBalance,
            HoursPlayedTotal = user.HoursPlayedTotal,
            LastPlayedGameTitle = user.LastPlayedGameTitle,
            IsPublisherFeePaid = user.IsPublisherFeePaid
        });
    }

    private string GenerateJwtToken(ApplicationUser user, string role)
    {
        var jwtSettings = _configuration.GetSection("Jwt");
        var secretKey = jwtSettings["SecretKey"] ?? "WASD_SUPER_SECRET_JWT_SIGNING_KEY_2026_WASD_STORE_KEY";
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ClaimTypes.Email, user.Email!),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Role, role)
        };

        var token = new JwtSecurityToken(
            issuer: jwtSettings["Issuer"] ?? "WASD.API",
            audience: jwtSettings["Audience"] ?? "WASD.Web",
            claims: claims,
            expires: DateTime.UtcNow.AddHours(24),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
