namespace WASD.API.Models;

public enum GameStatus
{
    Draft,
    PendingReview,
    Approved,
    Rejected
}

public class Game
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = "Action";
    public decimal Price { get; set; } = 0.00m;
    public string CoverUrl { get; set; } = string.Empty;
    public string BannerUrl { get; set; } = string.Empty;
    public string TrailerUrl { get; set; } = "https://www.youtube.com/embed/dQw4w9WgXcQ";
    public GameStatus Status { get; set; } = GameStatus.PendingReview;
    public string AgeRating { get; set; } = "PEGI 16";
    public string PublisherId { get; set; } = string.Empty;
    public string PublisherName { get; set; } = string.Empty;
    public string? ModNotes { get; set; }
    public double AverageRating { get; set; } = 4.5;
    public int ReviewCount { get; set; } = 0;
    public int TotalSalesCount { get; set; } = 0;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
