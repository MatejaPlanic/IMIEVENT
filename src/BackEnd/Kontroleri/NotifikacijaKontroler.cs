using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using System.Security.Claims;
using Microsoft.AspNetCore.SignalR;
using BackEnd.Hubs;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/Notifikacija")]
    public class NotifikacijaKontroler : ControllerBase
    {
        private readonly IMongoCollection<Notifikacija> _notifikacije;
        private readonly IHubContext<NotifikacijeHub> _hub;

        public NotifikacijaKontroler(IHubContext<NotifikacijeHub> hub)
        {
            var client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
            var database = client.GetDatabase("Organizacija");
            _notifikacije = database.GetCollection<Notifikacija>("Notifikacija");
            _hub = hub;
        }

        [Authorize]
        [HttpGet("moje")]
        public async Task<IActionResult> VratiMojeNotifikacije()
        {
            var korisnikId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (korisnikId == null) return Unauthorized();

            var notifikacije = await _notifikacije.Find(n => n.IdPrimaoca == korisnikId)
                                                  .SortByDescending(n => n.Datum)
                                                  .ToListAsync();
            return Ok(notifikacije);
        }

        // ➕ Kreiraj + realtime emit
        [Authorize]
        [HttpPost("posalji")]
        public async Task<IActionResult> Posalji([FromBody] Notifikacija n)
        {
            var kreatorId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (kreatorId == null) return Unauthorized();

            n.Id = null;
            n.IdKreatora = kreatorId;
            n.Datum = DateTime.UtcNow;
            n.Procitano = false;

            await _notifikacije.InsertOneAsync(n);

            await _hub.Clients.Group($"user:{n.IdPrimaoca}")
                .SendAsync("notificationReceived", new
                {
                    id = n.Id,
                    sadrzaj = n.Sadrzaj,
                    idPrimaoca = n.IdPrimaoca,
                    idKreatora = n.IdKreatora,
                    idDogadjaja = n.IdDogadjaja,
                    datum = n.Datum,
                    procitano = n.Procitano
                });

            return Ok("Notifikacija poslata.");
        }

        // Obeleži kao pročitanu + badge refresh
        [Authorize]
        [HttpPost("procitaj")]
        public async Task<IActionResult> Procitaj([FromQuery] string notifikacijaId)
        {
            var korisnikId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (korisnikId == null) return Unauthorized();

            var filter = Builders<Notifikacija>.Filter.Where(n => n.Id == notifikacijaId && n.IdPrimaoca == korisnikId);
            var update = Builders<Notifikacija>.Update.Set(n => n.Procitano, true);

            var res = await _notifikacije.UpdateOneAsync(filter, update);
            if (res.ModifiedCount == 0) return NotFound("Notifikacija nije pronađena.");

            var unread = await _notifikacije.CountDocumentsAsync(n => n.IdPrimaoca == korisnikId && !n.Procitano);
            await _hub.Clients.Group($"user:{korisnikId}").SendAsync("notificationsBadge", new { unread });

            return Ok("Obeležena kao pročitana.");
        }
    }
}
