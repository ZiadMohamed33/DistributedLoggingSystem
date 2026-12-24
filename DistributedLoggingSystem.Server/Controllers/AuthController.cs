using System.Security.Cryptography;
using System.Text;
using DistributedLoggingSystem.Server.Models;
using DistributedLoggingSystem.Server.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace DistributedLoggingSystem.Server.Controllers
{
    [ApiController]
    [Route("auth")]
    public class AuthController : ControllerBase
    {
        private readonly JwtTokenService _tokenService;
        private readonly LoginOptions _login;

        public AuthController(JwtTokenService tokenService, IOptions<LoginOptions> login)
        {
            _tokenService = tokenService;
            _login = login.Value;
        }

        [HttpPost("token")]
        public IActionResult CreateToken([FromBody] LoginRequest request)
        {
            // Both are always checked, so the response time doesn't reveal which one was wrong.
            var usernameMatches = Matches(request.Username, _login.Username);
            var passwordMatches = Matches(request.Password, _login.Password);

            if (!usernameMatches || !passwordMatches)
                return Unauthorized();

            var (token, expiresAt) = _tokenService.CreateToken(request.Username);
            return Ok(new { token, expiresAt });
        }

        private static bool Matches(string actual, string? expected)
        {
            // Without a configured value, nobody can sign in.
            if (string.IsNullOrEmpty(expected))
                return false;

            return CryptographicOperations.FixedTimeEquals(
                SHA256.HashData(Encoding.UTF8.GetBytes(actual)),
                SHA256.HashData(Encoding.UTF8.GetBytes(expected)));
        }
    }
}
