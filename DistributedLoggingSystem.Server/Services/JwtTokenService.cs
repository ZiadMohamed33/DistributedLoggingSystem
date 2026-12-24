using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace DistributedLoggingSystem.Server.Services
{
    public class JwtTokenService
    {
        private const string Issuer = "DistributedLoggingSystem";
        private const int MinimumKeyBytes = 32;
        private static readonly TimeSpan Lifetime = TimeSpan.FromHours(1);

        private readonly SymmetricSecurityKey _signingKey;

        public JwtTokenService(SymmetricSecurityKey signingKey)
        {
            _signingKey = signingKey;
        }

        public TokenValidationParameters ValidationParameters => new()
        {
            ValidIssuer = Issuer,
            ValidAudience = Issuer,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = _signingKey
        };

        public static SymmetricSecurityKey CreateSigningKey(string? configuredKey, bool isDevelopment)
        {
            if (string.IsNullOrEmpty(configuredKey) && isDevelopment)
            {
                // No key to set up or commit for local runs. Tokens stop working when the app restarts.
                return new SymmetricSecurityKey(RandomNumberGenerator.GetBytes(MinimumKeyBytes));
            }

            var keyBytes = Encoding.UTF8.GetBytes(configuredKey ?? string.Empty);

            if (keyBytes.Length < MinimumKeyBytes)
            {
                throw new InvalidOperationException(
                    $"Set Jwt:Key to a secret of at least {MinimumKeyBytes} characters, for example with the Jwt__Key environment variable.");
            }

            return new SymmetricSecurityKey(keyBytes);
        }

        public (string Token, DateTime ExpiresAt) CreateToken(string username)
        {
            var expiresAt = DateTime.UtcNow.Add(Lifetime);

            var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
            {
                Issuer = Issuer,
                Audience = Issuer,
                Subject = new ClaimsIdentity([new Claim(JwtRegisteredClaimNames.Sub, username)]),
                Expires = expiresAt,
                SigningCredentials = new SigningCredentials(_signingKey, SecurityAlgorithms.HmacSha256)
            });

            return (token, expiresAt);
        }
    }
}
