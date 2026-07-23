namespace WASD.API.DTOs;

public class CreateTicketDto
{
    public string Subject { get; set; } = string.Empty;
    public string InitialMessage { get; set; } = string.Empty;
    public string GameTitle { get; set; } = string.Empty;
    public string Category { get; set; } = "General Complaint";
    public string Priority { get; set; } = "Medium";
}

public class ReplyTicketDto
{
    public Guid TicketId { get; set; }
    public string Message { get; set; } = string.Empty;
}

public class UpdateTicketStatusDto
{
    public Guid TicketId { get; set; }
    public string Status { get; set; } = "Resolved"; // Open, InProgress, Resolved, Closed
    public decimal WalletCreditAdjustment { get; set; } = 0.00m; // Optional refund credit
}
