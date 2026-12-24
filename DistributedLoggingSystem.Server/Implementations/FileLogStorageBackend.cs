using System.Text.Json;
using DistributedLoggingSystem.Server.Interfaces;
using DistributedLoggingSystem.Server.Models;

namespace DistributedLoggingSystem.Server.Implementations
{
    public class FileLogStorageBackend : ILogStorageBackend
    {
        // Services log at the same time, and a file can only have one writer.
        private readonly SemaphoreSlim _fileAccess = new(1, 1);
        private readonly string _logDirectory;

        public FileLogStorageBackend(IConfiguration configuration)
        {
            _logDirectory = configuration.GetValue<string>("LogDirectory") ?? "/var/logs/distributed_system";
            Directory.CreateDirectory(_logDirectory);
        }

        public async Task StoreLogAsync(LogEntry logEntry)
        {
            var filePath = Path.Combine(_logDirectory, $"{DateTime.UtcNow:yyyy-MM-dd}.log");
            var logData = JsonSerializer.Serialize(logEntry) + Environment.NewLine;

            await _fileAccess.WaitAsync();
            try
            {
                await File.AppendAllTextAsync(filePath, logData);
            }
            finally
            {
                _fileAccess.Release();
            }
        }

        public async Task<IEnumerable<LogEntry>> RetrieveLogsAsync(LogQueryParameters parameters)
        {
            var logs = new List<LogEntry>();

            foreach (var file in Directory.GetFiles(_logDirectory, "*.log"))
            {
                foreach (var line in await ReadLinesAsync(file))
                {
                    var log = JsonSerializer.Deserialize<LogEntry>(line);

                    if (log != null && Matches(log, parameters))
                        logs.Add(log);
                }
            }

            return logs.OrderByDescending(l => l.Timestamp);
        }

        private async Task<string[]> ReadLinesAsync(string file)
        {
            await _fileAccess.WaitAsync();
            try
            {
                return await File.ReadAllLinesAsync(file);
            }
            finally
            {
                _fileAccess.Release();
            }
        }

        // Ignores case, like SQL Server does by default.
        private static bool Matches(LogEntry log, LogQueryParameters parameters) =>
            (string.IsNullOrEmpty(parameters.Service) || log.Service.Equals(parameters.Service, StringComparison.OrdinalIgnoreCase)) &&
            (string.IsNullOrEmpty(parameters.Level) || log.Level.Equals(parameters.Level, StringComparison.OrdinalIgnoreCase)) &&
            (!parameters.StartTime.HasValue || log.Timestamp >= parameters.StartTime) &&
            (!parameters.EndTime.HasValue || log.Timestamp <= parameters.EndTime);
    }
}
