namespace WASD.API.Models;

public enum TicketStatus
{
    Open,
    InProgress,
    Resolved,
    Closed
}

public class SupportTicket
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public string UserEmail { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string GameTitle { get; set; } = string.Empty;
    public string Category { get; set; } = "General Complaint"; // Game Bug, Billing Issue, Refund Request, Technical Issue
    public string Priority { get; set; } = "Medium"; // Low, Medium, High, Urgent
    public string AssignedAgentId { get; set; } = string.Empty;
    public string AssignedAgentName { get; set; } = "Support Agent (CC-AGENT-09)";
    public TicketStatus Status { get; set; } = TicketStatus.Open;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public List<TicketMessage> Messages { get; set; } = new();
}

public class TicketMessage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TicketId { get; set; }
    public string SenderId { get; set; } = string.Empty;
    public string SenderName { get; set; } = string.Empty;
    public string SenderRole { get; set; } = string.Empty; // User or CustomerCare
    public string Message { get; set; } = string.Empty;
    public DateTime SentAt { get; set; } = DateTime.UtcNow;
}
