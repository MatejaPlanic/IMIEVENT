using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

using System.Security.Claims;
using System.Reflection;
using MongoDB.Driver;

using DTO.Kupljena;
using BackEnd.Hubs;    // NotifikacijeHub
using BackEnd.DTO;     // Notifikacija model
using RadSaBazom;

namespace Kontroleri
{
    public class KupovinaKarteRequest
    {
        public int UkupnoPara { get; set; }
        public KupljenaKarta Karta { get; set; } = default!;
        public int Kolicina { get; set; }
        public int Dostupno { get; set; }
    }

    [ApiController]
    [Route("api/[controller]")] // api/KupiKarte
    public class KupiKarteKontroler : ControllerBase
    {
        private readonly IMongoCollection<Notifikacija> _notifikacije;
        private readonly IHubContext<NotifikacijeHub> _hub;

        public KupiKarteKontroler(IHubContext<NotifikacijeHub> hub)
        {
            var client = new MongoClient("mongodb://localhost:27017/");
            var database = client.GetDatabase("Organizacija");
            _notifikacije = database.GetCollection<Notifikacija>("Notifikacija");
            _hub = hub;
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Kupi([FromBody] KupovinaKarteRequest req)
        {
            var korisnikId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var username   = User.FindFirst(ClaimTypes.Name)?.Value;

            var poruka = await KonekcijaiRadSaBazom.KupiIzKase(
                korisnikId!,
                req.UkupnoPara,
                username!,
                req.Karta,
                req.Kolicina,
                req.Dostupno
            );

            // ---- nakon kupovine: snimi i emituji notifikaciju ----
            try
            {
                if (!string.IsNullOrWhiteSpace(korisnikId))
                {
                    // helperi koji bezbedno čitaju svojstva (case-insensitive) bez compile-time zavisnosti
                    static string? TryGetStringProp(object? obj, params string[] names)
                    {
                        if (obj == null) return null;
                        var t = obj.GetType();
                        foreach (var n in names)
                        {
                            var p = t.GetProperty(n, BindingFlags.Instance | BindingFlags.Public | BindingFlags.IgnoreCase);
                            if (p == null) continue;
                            var v = p.GetValue(obj);
                            if (v is string s && !string.IsNullOrWhiteSpace(s)) return s;
                        }
                        return null;
                    }
                    static string? TryGetIdProp(object? obj, params string[] names)
                    {
                        if (obj == null) return null;
                        var t = obj.GetType();
                        foreach (var n in names)
                        {
                            var p = t.GetProperty(n, BindingFlags.Instance | BindingFlags.Public | BindingFlags.IgnoreCase);
                            if (p == null) continue;
                            var v = p.GetValue(obj);
                            if (v != null)
                            {
                                var s = v.ToString();
                                if (!string.IsNullOrWhiteSpace(s)) return s;
                            }
                        }
                        return null;
                    }

                    // naziv/ID događaja – pokrivamo najčešće nazive polja (ne ruši build ako ih nema)
                    var dogadjajNaziv = TryGetStringProp(
                        req.Karta,
                        "NazivDogadjaja", "DogadjajNaziv", "NazivKarte", "Naziv", "naziv"
                    ) ?? "događaj";

                    var dogadjajId = TryGetIdProp(
                        req.Karta,
                        "IdDogadjaja", "DogadjajId", "dogadjajId", "EventId", "IdDogadjajaString"
                    );

                    // srpska gramatika: karta/karte/karata
                    static string Sufiks(int n)
                    {
                        if (n % 10 == 1 && n % 100 != 11) return "kartu";
                        if ((n % 10 >= 2 && n % 10 <= 4) && (n % 100 < 12 || n % 100 > 14)) return "karte";
                        return "karata";
                    }

                    var text = $"Kupili ste {req.Kolicina} {Sufiks(req.Kolicina)} za {dogadjajNaziv}.";
                    var now  = DateTime.UtcNow;

                    // 1) upiši u Mongo (isti format kao u PrimajDogadjaj/NotifikacijaKontroler)
                    var doc = new Notifikacija
                    {
                        Id          = null,
                        IdPrimaoca  = korisnikId!,
                        IdKreatora  = null,          // ako imaš ID organizatora — postavi ovde
                        IdDogadjaja = dogadjajId,
                        Sadrzaj     = text,
                        Datum       = now,
                        Procitano   = false
                    };
                    await _notifikacije.InsertOneAsync(doc);

                    // 2) realtime emit
                    await _hub.Clients.Group($"user:{korisnikId}")
                        .SendAsync("notificationReceived", new
                        {
                            id          = doc.Id,
                            sadrzaj     = doc.Sadrzaj,
                            idPrimaoca  = doc.IdPrimaoca,
                            idKreatora  = doc.IdKreatora,
                            idDogadjaja = doc.IdDogadjaja,
                            datum       = doc.Datum,
                            procitano   = doc.Procitano,
                            tip         = "purchase"
                        });

                    // 3) osveži badge
                    var unread = await _notifikacije.CountDocumentsAsync(n => n.IdPrimaoca == korisnikId && !n.Procitano);
                    await _hub.Clients.Group($"user:{korisnikId}")
                        .SendAsync("notificationsBadge", new { unread });
                }
            }
            catch
            {
                // ne rušiti endpoint zbog notifikacije
            }

            return Ok(new { poruka });
        }
    }
}
