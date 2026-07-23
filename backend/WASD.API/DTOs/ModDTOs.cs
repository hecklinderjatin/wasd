namespace WASD.API.DTOs;

public class ModReviewDto
{
    public Guid GameId { get; set; }
    public bool IsApproved { get; set; }
    public string AgeRating { get; set; } = "PEGI 16"; // PEGI 3, 7, 12, 16, 18 / ESRB E, T, M
    public string ModNotes { get; set; } = string.Empty;
}
