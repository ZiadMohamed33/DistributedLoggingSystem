using DistributedLoggingSystem.Server.Interfaces;
using DistributedLoggingSystem.Server.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DistributedLoggingSystem.Server.Controllers
{
    [ApiController]
    [Authorize]
    [Route("v1/logs")]
    public class LogsController : ControllerBase
    {
        private readonly ILogStorageBackend _logStorageBackend;

        public LogsController(ILogStorageBackend logStorageBackend)
        {
            _logStorageBackend = logStorageBackend;
        }

        [HttpPost]
        public async Task<IActionResult> StoreLog([FromBody] LogEntry logEntry)
        {
            logEntry.Id = 0; // Assigned by the storage, never by the caller.
            logEntry.Timestamp = ToUtc(logEntry.Timestamp);

            await _logStorageBackend.StoreLogAsync(logEntry);
            return Ok(new { message = "Log stored successfully." });
        }

        [HttpGet]
        public async Task<IActionResult> GetLogs([FromQuery] LogQueryParameters parameters)
        {
            var logs = await _logStorageBackend.RetrieveLogsAsync(parameters);
            return Ok(logs);
        }

        // A time sent without an offset is taken as UTC.
        private static DateTime ToUtc(DateTime value) => value.Kind == DateTimeKind.Unspecified
            ? DateTime.SpecifyKind(value, DateTimeKind.Utc)
            : value.ToUniversalTime();
    }
}
