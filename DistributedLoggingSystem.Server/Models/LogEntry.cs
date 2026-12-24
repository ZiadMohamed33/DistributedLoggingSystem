using System.ComponentModel.DataAnnotations;

namespace DistributedLoggingSystem.Server.Models
{
    public class LogEntry
    {
        [Key]
        public int Id { get; set; } // Primary Key
        public required string Service { get; set; }
        public required string Level { get; set; }
        public required string Message { get; set; }
        public DateTime Timestamp { get; set; }
    }
}
