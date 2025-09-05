using System.Net;
using Microsoft.AspNetCore.Mvc;
using DTO.Korisnik;
using Backend.Helper;
using RadSaBazom;
using MongoDB.Driver;
using System.Threading.Tasks;

namespace Kontroleri
{
    [ApiController]
    [Route("api/RegistrujKorisnika")]
    public class RegistracijaKontroler : ControllerBase
    {
        private readonly AuthHelper _authHelper;
        private readonly EmailService _emailService;

        private static readonly MongoClient _client =
            new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");

        private static readonly IMongoDatabase _baza = _client.GetDatabase("Organizacija");
        private static readonly IMongoCollection<Korisnik> _korisnici = _baza.GetCollection<Korisnik>("Korisnik");

        public RegistracijaKontroler(AuthHelper authHelper, EmailService emailService)
        {
            _authHelper = authHelper;
            _emailService = emailService;
        }

        [HttpPost]
        public async Task<IActionResult> RegistrujKorisnika([FromBody] Korisnik korisnik)
        {
            if (korisnik == null || string.IsNullOrWhiteSpace(korisnik.Email))
                return BadRequest("Nedostaju podaci.");
            
            korisnik.BrojKreiranihDogadjaja = 0;
            korisnik.BrojZapracenihKorisnika = 0;
            korisnik.BrojKreiranihResursa = 0;
            korisnik.BrojPosecenihDogadjaja = 0;

            var upisan = KonekcijaiRadSaBazom.RegistrujKorisnika(korisnik);
            if (upisan == null)
                return StatusCode(409, "Korisnik već postoji");

            string jwt = _authHelper.GenerateJWTToken(upisan);

            // npr. direktan backend verify endpoint
            var verifyUrl = $"http://softeng.pmf.kg.ac.rs:11032/verify/{korisnik.VerifikacioniToken}";

            var displayName = GetDisplayNameForEmail(upisan);
            var (_, bodyHtml) = BuildVerificationEmailBodies(displayName, verifyUrl);

            // ⬇⬇⬇ ISPRAVKA: tvoj EmailService prima (to, subject, body)
            await _emailService.SendEmailAsync(
                to: upisan.Email,
                subject: "Verifikacija naloga • IMI Event",
                body: bodyHtml // IsBodyHtml = true je u servisu, tako da je ovo ok
            );

            return Ok(new { token = jwt });
        }

        [HttpGet("verify/{token}")]
        public async Task<IActionResult> Verify(string token)
        {
            var korisnik = await _korisnici
                .Find(u => u.VerifikacioniToken == token)
                .FirstOrDefaultAsync();

            if (korisnik == null)
                return BadRequest("Nevažeći verifikacioni link.");

            if (korisnik.Verifikovan == true)
                return Ok("Nalog je već verifikovan.");

            var update = Builders<Korisnik>.Update
                .Set(u => u.Verifikovan, true)
                .Set(u => u.VerifikacioniToken, null);

            await _korisnici.UpdateOneAsync(u => u.Id == korisnik.Id, update);

            return Ok("Uspešno ste se verifikovali.");
        }

        // ===== Helpers =====

        private static string GetDisplayNameForEmail(Korisnik k)
        {
            // Koristi realno postojeća polja u tvom DTO-u
            // Pokušaji redom: Username -> Ime + Prezime -> Email(local-part) -> fallback
            var usernameProp = k.GetType().GetProperty("Username")?.GetValue(k)?.ToString();
            if (!string.IsNullOrWhiteSpace(usernameProp)) return usernameProp!;

            var ime = k.GetType().GetProperty("Ime")?.GetValue(k)?.ToString();
            var prezime = k.GetType().GetProperty("Prezime")?.GetValue(k)?.ToString();
            if (!string.IsNullOrWhiteSpace(ime) || !string.IsNullOrWhiteSpace(prezime))
                return $"{ime} {prezime}".Trim();

            if (!string.IsNullOrWhiteSpace(k.Email))
            {
                var at = k.Email.IndexOf('@');
                return at > 0 ? k.Email[..at] : k.Email;
            }
            return "korisniče";
        }

        private static (string text, string html) BuildVerificationEmailBodies(string displayName, string verifyUrl)
        {
            // Paleta u rangu onog za kartu
            const string BG      = "#F8FAFF";
            const string CARD    = "#FFFFFF";
            const string PRIMARY = "#4A628A";
            const string SKY     = "#7BA7D7";
            const string ACCENT  = "#FFC15E";
            const string BORDER  = "#E4E9F1";
            const string TEXT    = "#22324D";
            const string SUBTEXT = "#49558A";
            const string CHIP    = "#EEF3FF";
            const string SOFT    = "#EFF2F8";

            var text =
$@"Pozdrav {displayName},

Još jedan korak! Potrebno je da verifikuješ svoj nalog kako bi završio registraciju.

Klikni na sledeći link:
{verifyUrl}

Ako nisi ti pokrenuo/la registraciju, ignoriši ovu poruku.

Hvala!
IMI Event";

            var html =
$@"<!doctype html>
<html>
<head>
  <meta charset=""utf-8"">
  <meta name=""viewport"" content=""width=device-width,initial-scale=1"">
  <title>Verifikacija naloga • IMI Event</title>
</head>
<body style=""background:{BG};margin:0;padding:24px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:{TEXT};"">
  <div style=""max-width:680px;margin:0 auto;"">
    <div style=""text-align:center;margin-bottom:10px;"">
      <div style=""display:inline-block;background:{CHIP};border:1px solid {BORDER};color:{PRIMARY};
                  padding:8px 12px;border-radius:12px;font-weight:700;letter-spacing:.3px"">
        IMI EVENT • VERIFIKACIJA NALOGA
      </div>
    </div>

    <div style=""background:{CARD};border:1px solid {BORDER};border-radius:16px;box-shadow:0 6px 22px rgba(34,50,77,.07);overflow:hidden"">
      <div style=""height:6px;background:linear-gradient(90deg,{PRIMARY}, {SKY})""></div>

      <div style=""padding:22px 20px 10px 20px"">
        <h1 style=""margin:0 0 6px;font-size:22px;line-height:1.25;color:{TEXT}"">Pozdrav {WebUtility.HtmlEncode(displayName)} 👋</h1>
        <p style=""margin:0;color:{SUBTEXT}"">Još samo jedan korak! Potrebno je da potvrdiš svoj nalog kako bi
        završio/la registraciju i mogao/la da koristiš IMI Event.</p>

        <div style=""margin:18px 0 22px;text-align:center"">
          <a href=""{WebUtility.HtmlEncode(verifyUrl)}""
             style=""display:inline-block;background:{PRIMARY};color:#fff;text-decoration:none;
                    padding:12px 20px;border-radius:12px;font-weight:800;letter-spacing:.35px"">
            Verifikuj nalog
          </a>
        </div>

        <div style=""margin:8px 0 0;padding:12px;border-radius:12px;background:{SOFT};color:{SUBTEXT};font-size:13px"">
          Ako dugme ne radi, iskopiraj ovaj link u adresnu traku:<br>
          <span style=""word-break:break-all;color:{PRIMARY}"">{WebUtility.HtmlEncode(verifyUrl)}</span>
        </div>

        <div style=""margin:18px 0 4px"">
          <span style=""display:inline-block;background:{ACCENT};color:#111827;font-weight:800;
                         padding:6px 10px;border-radius:10px;letter-spacing:.25px"">Hvala! ✨</span>
        </div>
      </div>

      <div style=""padding:12px 20px;color:{SUBTEXT};font-size:12px;border-top:1px solid {SOFT}"">
        Ako nisi ti pokrenuo/la registraciju, ignoriši ovu poruku.
        <div style=""margin-top:6px"">© {System.DateTime.Now.Year} IMI Event</div>
      </div>
    </div>
  </div>
</body>
</html>";

            return (text, html);
        }
    }
}
