using BackEnd.Services;
using DTO.Korisnik;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RadSaBazom;
using System.Security.Claims;
using MongoDB.Driver;
using Microsoft.AspNetCore.SignalR;
using BackEnd.Hubs;

namespace BackEnd.Kontroleri
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class PracenjeKorisnikaKontroler : ControllerBase
    {
        private readonly IMongoCollection<Notifikacija> _notifikacije;
        private readonly IHubContext<NotifikacijeHub> _hub;

        public PracenjeKorisnikaKontroler(IHubContext<NotifikacijeHub> hub)
        {
            var client = new MongoClient("mongodb://localhost:27017/");
            var database = client.GetDatabase("Organizacija");
            _notifikacije = database.GetCollection<Notifikacija>("Notifikacija");
            _hub = hub;
        }

        [HttpGet("Zaprati")]
        public async Task<IActionResult> ZapratiKorisnika([FromQuery] string korisnikZaZapracivanjeId)
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username); // follower (ko prati)
            if (korisnik == null)
                return NotFound("Vaš nalog nije pronađen.");

            if (korisnik.Id == korisnikZaZapracivanjeId)
                return BadRequest("Ne mozes sam sebe da zapratis alo");

            korisnik.Pracenja ??= new List<string>();
            var korisnik1 = KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(korisnikZaZapracivanjeId); // following (koga prate)
            if (korisnik1 == null)
                return NotFound("Korisnik za praćenje nije pronađen.");

            var novoPracenje = false;
            if (!korisnik.Pracenja.Contains(korisnikZaZapracivanjeId))
            {
                korisnik.Pracenja.Add(korisnikZaZapracivanjeId);
                korisnik1.Pratioci ??= new List<string>();
                if (!korisnik1.Pratioci.Contains(korisnik.Id))
                    korisnik1.Pratioci.Add(korisnik.Id);

                KonekcijaiRadSaBazom.DodajPracenje(korisnik.Id);
                KonekcijaiRadSaBazom.DodajPratioca(korisnikZaZapracivanjeId);
                novoPracenje = true;
            }

            KonekcijaiRadSaBazom.IzmeniKorisnika(username, korisnik);
            KonekcijaiRadSaBazom.IzmeniKorisnika(korisnik1.Username, korisnik1);

            // Ako je stvarno novo praćenje → napravi notifikaciju korisniku koji je zapraćen
            if (novoPracenje)
            {
                var n = new Notifikacija
                {
                    Id = null,
                    IdPrimaoca = korisnikZaZapracivanjeId, // prima onaj KOJI JE ZAPRAĆEN
                    IdKreatora = korisnik.Id,              // onaj KO je zapratio
                    IdDogadjaja = null,
                    Sadrzaj = "Novi pratilac",
                    Datum = DateTime.UtcNow,
                    Procitano = false
                };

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

                var unread = await _notifikacije.CountDocumentsAsync(x => x.IdPrimaoca == n.IdPrimaoca && !x.Procitano);
                await _hub.Clients.Group($"user:{n.IdPrimaoca}")
                    .SendAsync("notificationsBadge", new { unread });
            }

            return Ok("Uspešno ste zapratili korisnika.");
        }

        [HttpDelete("Otprati")]
        public IActionResult OtpratiKorisnika([FromQuery] string korisnikId)
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("Niste autorizovani.");

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);           // follower
            var korisnik1 = KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(korisnikId); // following
            if (korisnik == null || korisnik1 == null)
                return NotFound("Nalog nije pronađen.");

            if (korisnik.Id == korisnikId)
                return BadRequest("Ne mozes sam sebe da otpratis alo");

            if (korisnik.Pracenja != null && korisnik.Pracenja.Contains(korisnikId))
            {
                korisnik.Pracenja.Remove(korisnikId);
                korisnik1.Pratioci?.Remove(korisnik.Id);

                KonekcijaiRadSaBazom.OduzmiPracenje(korisnik.Id);
                KonekcijaiRadSaBazom.OduzmiPratioca(korisnikId);
            }

            KonekcijaiRadSaBazom.IzmeniKorisnika(username, korisnik);
            KonekcijaiRadSaBazom.IzmeniKorisnika(korisnik1.Username, korisnik1);

            // (po želji: ovde može i notifikacija "korisnik vas je otpratio" — obično se ne šalje)

            return Ok("Uspešno ste otpratili korisnika.");
        }

        [HttpGet("ListaZapracenih")]
        public IActionResult VratiZapracene()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized();

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Korisnik nije pronađen.");

            var lista = new List<object>();
            if (korisnik.Pracenja != null)
            {
                foreach (var id in korisnik.Pracenja)
                {
                    var k = KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(id);
                    if (k != null)
                    {
                        lista.Add(new { id = k.Id, username = k.Username, slika = k.Slika });
                    }
                }
            }

            return Ok(lista);
        }
        [HttpGet("ListaPratilaca")]
        public IActionResult VratiPratioce()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized();

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Korisnik nije pronađen.");

            var lista = new List<object>();
            if (korisnik.Pratioci != null)
            {
                foreach (var id in korisnik.Pratioci)
                {
                    var k = KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(id);
                    if (k != null)
                    {
                        lista.Add(new { id = k.Id, username = k.Username, slika = k.Slika });
                    }
                }
            }

            return Ok(lista);
        }
        
        [HttpGet("ListaPratilaca")]
        public IActionResult VratiPratioce()
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            if (string.IsNullOrEmpty(username))
                return Unauthorized();

            var korisnik = KonekcijaiRadSaBazom.DajKorisnika(username);
            if (korisnik == null)
                return NotFound("Korisnik nije pronađen.");

            var lista = new List<object>();
            if (korisnik.Pratioci != null)
            {
                foreach (var id in korisnik.Pratioci)
                {
                    var k = KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(id);
                    if (k != null)
                    {
                        lista.Add(new { id = k.Id, username = k.Username });
                    }
                }
            }

            return Ok(lista);
        }



    }
}
