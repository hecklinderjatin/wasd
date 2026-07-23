namespace WASD.API.DTOs;

public class CheckoutDto
{
    public List<Guid> GameIds { get; set; } = new();
}

public class RateGameDto
{
    public Guid GameId { get; set; }
    public int Rating { get; set; } // 1 to 5 stars
    public string Comment { get; set; } = string.Empty;
}

public class CheckoutResultDto
{
    public Guid OrderId { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal RemainingWalletBalance { get; set; }
    public string Message { get; set; } = "Purchase successful!";
}
