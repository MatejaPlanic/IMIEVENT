using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BackEnd.DTO;
using BackEnd.Services;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/home")]
    public class HomeController : ControllerBase
    {
        private readonly IHomeService _home;
        public HomeController(IHomeService home) => _home = home;

        [HttpGet("sections")]
        [AllowAnonymous]
        public async Task<ActionResult<HomeSectionsDto>> GetSections(CancellationToken ct)
        {
            string? userId =
                User.FindFirstValue(ClaimTypes.NameIdentifier) ??
                User.FindFirstValue("sub") ??
                User.FindFirstValue("uid");

            var dto = await _home.BuildSectionsAsync(userId, ct);
            return Ok(dto);
        }
    }
}
