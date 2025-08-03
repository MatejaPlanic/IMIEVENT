using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using BackEnd.DTO;
using System.Security.Claims;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class NotifikacijaKontroler : ControllerBase
    {
        private readonly IMongoCollection<Notifikacija> _notifikacije;

        public NotifikacijaKontroler()
        {
            var client = new MongoClient("mongodb://localhost:27017/");
            var database = client.GetDatabase("Organizacija");
            _notifikacije = database.GetCollection<Notifikacija>("Notifikacija");
        }

        [Authorize]
        [HttpGet("moje")]
        public async Task<IActionResult> VratiMojeNotifikacije()
        {
            var korisnikId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (korisnikId == null)
                return Unauthorized();

            var notifikacije = await _notifikacije.Find(n => n.IdPrimaoca == korisnikId)
                                                  .SortByDescending(n => n.Datum)
                                                  .ToListAsync();

            return Ok(notifikacije);
        }
    }
}
