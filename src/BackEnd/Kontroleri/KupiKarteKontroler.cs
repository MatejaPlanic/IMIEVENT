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
    public class KupiKarte : ControllerBase
    {
        private readonly IMongoCollection<Notifikacija> _notifikacije;
        private readonly IHubContext<NotifikacijeHub> _hub;

        public KupiKarte(IHubContext<NotifikacijeHub> hub)
        {
            var client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
            var database = client.GetDatabase("Organizacija");
            _notifikacije = database.GetCollection<Notifikacija>("Notifikacija");
            _hub = hub;
        }

        // ---- helper: robustna detekcija uspeha ----
        private static bool IsSuccessResult(object? result)
        {
            if (result == null) return false;

            // 1) bool
            if (result is bool b) return b;

            // 2) pokušaj da pročitamo svojstva Uspeh/Success (bool) ili Status (string)
            var t = result.GetType();

            object? TryGet(string name)
            {
                var p = t.GetProperty(name, BindingFlags.Instance | BindingFlags.Public | BindingFlags.IgnoreCase);
                return p?.GetValue(result);
            }

            if (TryGet("Uspeh") is bool uspehBool) return uspehBool;
            if (TryGet("Success") is bool successBool) return successBool;

            if (TryGet("Status") is string statusStr)
            {
                if (statusStr.Equals("ok", StringComparison.OrdinalIgnoreCase) ||
                    statusStr.Equals("success", StringComparison.OrdinalIgnoreCase) ||
                    statusStr.Equals("uspeh", StringComparison.OrdinalIgnoreCase) ||
                    statusStr.Equals("uspesno", StringComparison.OrdinalIgnoreCase))
                    return true;
            }

            // 3) string poruka – heuristike (pozitivne vs negativne reči)
            if (result is string s)
            {
                var txt = s.Trim();

                // negativne fraze imaju prioritet
                string[] neg = { "nedovoljno", "nema dovoljno", "greš", "gres", "neuspe", "odbij" };
                if (neg.Any(n => txt.Contains(n, StringComparison.OrdinalIgnoreCase)))
                    return false;

                string[] pos = { "uspe", "kupl", "realizov", "potvrđ", "potvrdj" };
                if (pos.Any(p => txt.Contains(p, StringComparison.OrdinalIgnoreCase)))
                    return true;

                return false;
            }

            // 4) ako postoji Poruka/Message kao string, probaj heuristiku nad njom
            if (TryGet("Poruka") is string porukaStr)
            {
                return IsSuccessResult(porukaStr);
            }
            if (TryGet("Message") is string msgStr)
            {
                return IsSuccessResult(msgStr);
            }

            return false;
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Kupi([FromBody] KupovinaKarteRequest req)
        {
            var korisnikId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var username   = User.FindFirst(ClaimTypes.Name)?.Value;

            // rezultat iz servisa (može biti string ili objekat)
            var rezultatKupovine = await KonekcijaiRadSaBazom.KupiIzKase(
                korisnikId!,
                req.UkupnoPara,
                username!,
                req.Karta,
                req.Kolicina,
                req.Dostupno
            );

            // >>>>>>> OVDE JE KLJUČ: šalji notifikaciju SAMO AKO JE USPEH <<<<<<<
            var jeUspeh = IsSuccessResult(rezultatKupovine);

            if (jeUspeh)
            {
                try
                {
                    if (!string.IsNullOrWhiteSpace(korisnikId))
                    {
                        // helperi za čitanje svojstava iz req.Karta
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

                        var dogadjajNaziv = TryGetStringProp(
                            req.Karta,
                            "NazivDogadjaja", "DogadjajNaziv", "NazivKarte", "Naziv", "naziv"
                        ) ?? "događaj";

                        var dogadjajId = TryGetIdProp(
                            req.Karta,
                            "IdDogadjaja", "DogadjajId", "dogadjajId", "EventId", "IdDogadjajaString"
                        );

                        static string Sufiks(int n)
                        {
                            if (n % 10 == 1 && n % 100 != 11) return "kartu";
                            if ((n % 10 >= 2 && n % 10 <= 4) && (n % 100 < 12 || n % 100 > 14)) return "karte";
                            return "karata";
                        }

                        var text = $"Kupili ste {req.Kolicina} {Sufiks(req.Kolicina)} za {dogadjajNaziv}.";
                        var now  = DateTime.UtcNow;

                        var doc = new Notifikacija
                        {
                            Id          = null,
                            IdPrimaoca  = korisnikId!,
                            IdKreatora  = null,
                            IdDogadjaja = dogadjajId,
                            Sadrzaj     = text,
                            Datum       = now,
                            Procitano   = false
                        };
                        await _notifikacije.InsertOneAsync(doc);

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

                        var unread = await _notifikacije.CountDocumentsAsync(n => n.IdPrimaoca == korisnikId && !n.Procitano);
                        await _hub.Clients.Group($"user:{korisnikId}")
                            .SendAsync("notificationsBadge", new { unread });
                    }
                }
                catch
                {
                    // ne ruši endpoint zbog notifikacije
                }
            }

            // ostavljam postojeći odgovor (ne menjam status kod)
            return Ok(new { poruka = rezultatKupovine });
        }
    }
}
