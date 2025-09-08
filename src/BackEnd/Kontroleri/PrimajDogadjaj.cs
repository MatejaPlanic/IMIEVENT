using BackEnd.DTO;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.IO;
using RadSaBazom;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using MongoDB.Driver;
using Microsoft.AspNetCore.SignalR;
using BackEnd.Hubs;
using System.Data;

namespace BackEnd.Kontroleri
{
    [Authorize(Roles = "Organizator")]
    [ApiController]
    [Route("api/PrimajDogadjaj")]
    public class PrimajDogadjaj : ControllerBase
    {
        private readonly IMongoCollection<Notifikacija> _notifikacije;
        private readonly IHubContext<NotifikacijeHub> _hub;

        public PrimajDogadjaj(IHubContext<NotifikacijeHub> hub)
        {
            var client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
            var database = client.GetDatabase("Organizacija");
            _notifikacije = database.GetCollection<Notifikacija>("Notifikacija");
            _hub = hub;
        }

        [HttpPost]
        public async Task<IActionResult> KreirajDogadjaj([FromForm] string dogadjaj, [FromForm] List<IFormFile> slike)
        {
            if (string.IsNullOrWhiteSpace(dogadjaj))
                return BadRequest("Dogadjaj nije poslat.");

            Dogadjaj dogadjajObj;
            try
            {
                dogadjajObj = JsonConvert.DeserializeObject<Dogadjaj>(dogadjaj);

                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                    return Unauthorized();

                dogadjajObj.KorisnikId = userId;
            }
            catch (JsonException)
            {
                return BadRequest("Neispravan JSON za dogadjaj.");
            }

            if (slike != null && slike.Count > 0)
            {
                dogadjajObj.Slike = new List<byte[]>();
                foreach (var slika in slike)
                {
                    using var ms = new MemoryStream();
                    await slika.CopyToAsync(ms);
                    dogadjajObj.Slike.Add(ms.ToArray());
                }
            }

            Console.WriteLine($"Primljeno slika: {slike?.Count ?? 0}");
            Console.WriteLine($"Dogadjaj naziv: {dogadjajObj.Naziv}");
            Console.WriteLine($"Dogadjaj sadrži {dogadjajObj.Slike?.Count ?? 0} slika");

            // Sačuvaj događaj (tvoja postojeća logika)
            KonekcijaiRadSaBazom.SacuvajDogadjaj(dogadjajObj);

            // Pošalji notifikacije svim pratiocima kreatora
            await PosaljiNotifikacijeZaNoviDogadjajAsync(dogadjajObj);

            return Ok(dogadjajObj.Id);
        }

        private async Task PosaljiNotifikacijeZaNoviDogadjajAsync(Dogadjaj d)
        {
            // Nađi kreatora i njegove pratioce
            var kreator = KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(d.KorisnikId);
            var followerIds = kreator?.Pratioci ?? new List<string>();
            if (followerIds.Count == 0) return;

            var now = DateTime.UtcNow;

            var docs = followerIds.Select(fid => new Notifikacija
            {
                Id          = null,
                IdPrimaoca  = fid,
                IdKreatora  = d.KorisnikId,
                IdDogadjaja = d.Id,
                Sadrzaj     = $"Novi događaj: {d.Naziv}",
                Datum       = now,
                Procitano   = false
            }).ToList();

            await _notifikacije.InsertManyAsync(docs);

            // Emituj real-time + osveži badge svakom primaocu
            foreach (var n in docs)
            {
                await _hub.Clients.Group($"user:{n.IdPrimaoca}")
                    .SendAsync("notificationReceived", new
                    {
                        id          = n.Id,
                        sadrzaj     = n.Sadrzaj,
                        idPrimaoca  = n.IdPrimaoca,
                        idKreatora  = n.IdKreatora,
                        idDogadjaja = n.IdDogadjaja,
                        datum       = n.Datum,
                        procitano   = n.Procitano
                    });

                var unread = await _notifikacije.CountDocumentsAsync(x => x.IdPrimaoca == n.IdPrimaoca && !x.Procitano);
                await _hub.Clients.Group($"user:{n.IdPrimaoca}")
                    .SendAsync("notificationsBadge", new { unread });
            }
        }
    }
}
