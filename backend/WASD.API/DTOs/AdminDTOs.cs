namespace WASD.API.DTOs;

public class UserManageDto
{
    public string Id { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public decimal WalletBalance { get; set; }
    public bool IsActive { get; set; }
    public bool IsPublisherFeePaid { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class ChangeRoleDto
{
    public string NewRole { get; set; } = string.Empty;
}

public class ChangeStatusDto
{
    public bool IsActive { get; set; }
}

public class PlatformMetricsDto
{
    public decimal TotalPlatformRevenue { get; set; } // Total 30% platform fee cut collected
    public decimal TotalGrossSales { get; set; }
    public decimal TotalPublisherPayouts { get; set; }
    public int TotalUsersCount { get; set; }
    public int TotalPublishersCount { get; set; }
    public int TotalGamesApprovedCount { get; set; }
    public int TotalGamesPendingCount { get; set; }
    public int TotalTicketsOpenCount { get; set; }
}
