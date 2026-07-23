using Microsoft.AspNetCore.Identity;

namespace WASD.API.Models;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public string AvatarUrl { get; set; } = "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80";
    public string Bio { get; set; } = "WASD Gaming Enthusiast";
    public decimal WalletBalance { get; set; } = 100.00m;
    public bool IsPublisherFeePaid { get; set; } = false;
    public int HoursPlayedTotal { get; set; } = 0;
    public string LastPlayedGameTitle { get; set; } = "None";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
}
