namespace WASD.API.DTOs;

public class CreateGameDto
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = "Action";
    public decimal Price { get; set; }
    public string CoverUrl { get; set; } = string.Empty;
    public string BannerUrl { get; set; } = string.Empty;
    public string TrailerUrl { get; set; } = string.Empty;
}

public class PublisherAnalyticsDto
{
    public decimal TotalGrossSales { get; set; }
    public decimal PlatformFeeDeducted { get; set; } // 30% cut
    public decimal NetEarnings { get; set; } // 70% payout
    public int TotalUnitsSold { get; set; }
    public int TotalPublishedGames { get; set; }
    public bool IsPublisherFeePaid { get; set; }
}
