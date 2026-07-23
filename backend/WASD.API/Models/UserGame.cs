namespace WASD.API.Models;

public class UserGame
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid GameId { get; set; }
    public DateTime PurchaseDate { get; set; } = DateTime.UtcNow;
    public int HoursPlayed { get; set; } = 0;
    public DateTime? LastPlayed { get; set; }
    public bool IsLiked { get; set; } = false;

    // Navigation property
    public Game? Game { get; set; }
}
