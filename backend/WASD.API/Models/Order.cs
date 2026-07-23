namespace WASD.API.Models;

public class Order
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string UserEmail { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public decimal PlatformFeeCut { get; set; } // 30% Platform cut
    public decimal PublisherPayout { get; set; } // 70% Publisher share
    public DateTime OrderDate { get; set; } = DateTime.UtcNow;
    
    public List<OrderItem> Items { get; set; } = new();
}

public class OrderItem
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid OrderId { get; set; }
    public Guid GameId { get; set; }
    public string GameTitle { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string PublisherId { get; set; } = string.Empty;
}
