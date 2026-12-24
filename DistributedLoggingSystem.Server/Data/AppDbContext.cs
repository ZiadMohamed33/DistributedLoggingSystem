using DistributedLoggingSystem.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace DistributedLoggingSystem.Server.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<LogEntry> LogEntries { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // SQL Server doesn't keep the time zone, so mark stored times as UTC when reading them back.
            modelBuilder.Entity<LogEntry>()
                .Property(l => l.Timestamp)
                .HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
        }
    }
}
