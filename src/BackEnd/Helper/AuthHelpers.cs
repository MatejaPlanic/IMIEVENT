
using Microsoft.IdentityModel.Tokens;
using RadSaBazom;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using DTO.Korisnik;

namespace Backend.Helper
{
    public class AuthHelper
    {
        private readonly IConfiguration _configuration;

        public AuthHelper(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GenerateJWTToken(Korisnik user)
        {
            var claims = new List<Claim>
               {
                   new Claim(ClaimTypes.NameIdentifier, user.Id ?? string.Empty),
                   new Claim(ClaimTypes.Name, user.Username ?? string.Empty),
                   new Claim(ClaimTypes.Email, user.Email ?? string.Empty),
                   new Claim(ClaimTypes.Role, user.Organizator.HasValue && user.Organizator.Value ? "Organizator" : "User")
               };

            var jwtToken = new JwtSecurityToken(
                claims: claims,
                notBefore: DateTime.UtcNow,
                expires: DateTime.UtcNow.AddDays(30),
                signingCredentials: new SigningCredentials(
                    new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(_configuration["ApplicationSettings:JWT_Secret"])
                    ),
                    SecurityAlgorithms.HmacSha256Signature)
            );

            return new JwtSecurityTokenHandler().WriteToken(jwtToken);
        }
    }



}