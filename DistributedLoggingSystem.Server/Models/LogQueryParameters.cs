namespace DistributedLoggingSystem.Server.Models
{
    /// <summary>Search filters. A filter that isn't set matches every log entry.</summary>
    public class LogQueryParameters
    {
        public string? Service { get; set; }
        public string? Level { get; set; }
        public DateTime? StartTime { get; set; }
        public DateTime? EndTime { get; set; }
    }
}
