namespace DistributedLoggingSystem.Server.Services
{
    /// <summary>The account that can request a token, read from the "Login" settings.</summary>
    public class LoginOptions
    {
        public string? Username { get; set; }
        public string? Password { get; set; }
    }
}
