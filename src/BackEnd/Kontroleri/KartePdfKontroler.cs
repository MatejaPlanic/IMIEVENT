using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Security.Claims;
using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using MongoDB.Bson;
using MongoDB.Bson.Serialization;
using MongoDB.Driver;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using DTO.Kupljena;

// Mail
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using System.Net; // HtmlEncode

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class KupljenaKartaPdfKontroler : ControllerBase
    {
        private readonly IMongoDatabase _db;
        private readonly IMongoCollection<KupljenaKarta> _kupljene;
        private readonly IMongoCollection<BsonDocument> _raw;
        private readonly IConfiguration _config;

        public KupljenaKartaPdfKontroler(IConfiguration config)
        {
            _config = config;

            var mongoConn = _config.GetConnectionString("Mongo") ?? "mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin";
            var mongoDb   = _config["MongoDatabase"] ?? "Organizacija";

            var client = new MongoClient(mongoConn);
            _db        = client.GetDatabase(mongoDb);
            _kupljene  = _db.GetCollection<KupljenaKarta>("KupljenaKarta");
            _raw       = _db.GetCollection<BsonDocument>("KupljenaKarta");

            QuestPDF.Settings.License = LicenseType.Community;
            // QuestPDF.Settings.EnableDebugging = true;
        }

        // ===== PDF endpoints =====

        /// <summary>value: karta.id (string), narudzbenica ili _id (ObjectId).</summary>
        [HttpGet("stampaj/{value}")]
        public async Task<IActionResult> StampajIzBaze(string value, CancellationToken ct)
        {
            var (karta, rawDoc, key) = await FindKartu(value, ct);
            if (karta is null) return NotFound("Karta nije pronađena.");

            string? qrString = !string.IsNullOrWhiteSpace(karta.qrCode) ? karta.qrCode : TryExtractQrFromRaw(rawDoc);

            var pdf = BuildSinglePagePdf(karta, qrString);
            var filenameSafe = (karta.narudzbenica ?? key).Replace("/", "_").Replace("\\", "_");
            return File(pdf, "application/pdf", $"karta_{filenameSafe}.pdf");
        }

        [HttpPost("preview")]
        public IActionResult Preview([FromBody] KupljenaKarta karta)
        {
            if (karta is null)
                return BadRequest("Nedostaje telo zahteva.");

            var pdf  = BuildSinglePagePdf(karta, karta.qrCode);
            var name = !string.IsNullOrWhiteSpace(karta.narudzbenica)
                ? $"karta_{karta.narudzbenica}.pdf"
                : (!string.IsNullOrWhiteSpace(karta.id) ? $"karta_{karta.id}.pdf" : "karta_preview.pdf");

            return File(pdf, "application/pdf", name);
        }

        // ===== Email endpoints =====

        /// <summary>Pošalji PDF sebi na email (value: id / narudžbenica / _id).</summary>
        [HttpPost("posalji-sebi/{value}")]
        public async Task<IActionResult> PosaljiSebi(string value, CancellationToken ct)
        {
            var email = GetUserEmail();
            if (string.IsNullOrWhiteSpace(email))
                return BadRequest("Nije moguće utvrditi email korisnika iz tokena.");

            var (karta, rawDoc, key) = await FindKartu(value, ct);
            if (karta is null) return NotFound("Karta nije pronađena.");

            string? qrString = !string.IsNullOrWhiteSpace(karta.qrCode) ? karta.qrCode : TryExtractQrFromRaw(rawDoc);
            var pdf = BuildSinglePagePdf(karta, qrString);

            var filenameSafe = (karta.narudzbenica ?? key).Replace("/", "_").Replace("\\", "_");
            var subject = $"Vaša karta #{karta.narudzbenica ?? karta.id ?? key}";
            var displayName = GetUserDisplayName(karta.username);
            var (textBody, htmlBody) = BuildEmailBodies(karta, displayName);

            try
            {
                await SendEmailAsync(
                    toEmail: email!,
                    subject: subject,
                    bodyText: textBody,
                    bodyHtml: htmlBody,
                    attachment: pdf,
                    attachmentName: $"karta_{filenameSafe}.pdf",
                    ct: ct
                );
                return Ok(new { ok = true, to = email });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Greška pri slanju emaila: {ex.Message}");
            }
        }

        /// <summary>Pošalji PDF sebi (bez traženja u bazi) – koristi payload.</summary>
        [HttpPost("posalji-sebi-preview")]
        public async Task<IActionResult> PosaljiSebiPreview([FromBody] KupljenaKarta karta, CancellationToken ct)
        {
            var email = GetUserEmail();
            if (string.IsNullOrWhiteSpace(email))
                return BadRequest("Nije moguće utvrditi email korisnika iz tokena.");

            if (karta is null)
                return BadRequest("Nedostaje telo zahteva.");

            var pdf = BuildSinglePagePdf(karta, karta.qrCode);

            var filenameSafe = (karta.narudzbenica ?? karta.id ?? "karta_preview").Replace("/", "_").Replace("\\", "_");
            var subject = $"Vaša karta #{karta.narudzbenica ?? karta.id ?? "preview"}";
            var displayName = GetUserDisplayName(karta.username);
            var (textBody, htmlBody) = BuildEmailBodies(karta, displayName);

            try
            {
                await SendEmailAsync(
                    toEmail: email!,
                    subject: subject,
                    bodyText: textBody,
                    bodyHtml: htmlBody,
                    attachment: pdf,
                    attachmentName: $"karta_{filenameSafe}.pdf",
                    ct: ct
                );
                return Ok(new { ok = true, to = email });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Greška pri slanju emaila: {ex.Message}");
            }
        }

        // ===== PDF layout =====

        private byte[] BuildSinglePagePdf(KupljenaKarta k, string? qrString)
        {
            var s = k.sesije?.FirstOrDefault();

            // NOVO: odvojeni datum i vreme (početak/kraj)
            var (startDateLabel, startTimeLabel) = BuildDateTimePair(s?.datumPocetka, s?.vremePocetka);
            var (endDateLabel,   endTimeLabel)   = BuildDateTimePair(s?.datumKraja,   s?.vremeKraja);

            // Decode QR (data-URL ili base64)
            byte[]? qrBytes = null;
            if (TryDecodeImageDataUrlOrBase64(qrString, out var dec))
                qrBytes = dec;

            var brand       = Colors.Indigo.Darken2;
            var brandSoft   = Colors.Indigo.Lighten5;
            var chipBg      = Colors.White;
            var chipText    = Colors.Black;
            var panelBorder = Colors.Grey.Lighten3;
            var subtleText  = Colors.Grey.Darken2;

            const float qrSize = 260f;
            var displayNameForPdf = string.IsNullOrWhiteSpace(k.username) ? GetUserDisplayName() : k.username;

            var doc = Document.Create(d =>
            {
                d.Page(p =>
                {
                    p.Margin(28);
                    p.Size(PageSizes.A4);
                    p.PageColor(Colors.White);
                    p.DefaultTextStyle(x => x.FontSize(12).FontColor(Colors.Black));

                    p.Content().Column(root =>
                    {
                        root.Spacing(14);

                        // Header
                        root.Item().Row(header =>
                        {
                            header.RelativeItem().Column(c =>
                            {
                                c.Spacing(6);
                                c.Item().Text(t =>
                                {
                                    t.Span(k.nazivDogadjaja ?? "Događaj")
                                     .Bold()
                                     .FontSize(26)
                                     .FontColor(brand);
                                });

                                if (!string.IsNullOrWhiteSpace(k.lokacijaDogadjaja))
                                {
                                    c.Item().Text(t =>
                                    {
                                        t.Span("Lokacija: ").SemiBold().FontSize(14).FontColor(subtleText);
                                        t.Span(k.lokacijaDogadjaja!).FontSize(14).FontColor(subtleText);
                                    });
                                }
                            });

                            if (!string.IsNullOrWhiteSpace(k.nazivKarte))
                            {
                                header.AutoItem().Element(ch =>
                                {
                                    ch.Background(Colors.Indigo.Darken1)
                                      .Border(1f, Colors.Indigo.Darken1)
                                      .PaddingVertical(10)
                                      .PaddingHorizontal(16)
                                      .Text(txt =>
                                      {
                                          txt.Span("TIP KARTE: ").SemiBold().FontColor(Colors.White).FontSize(12);
                                          txt.Span(k.nazivKarte!).Bold().FontColor(Colors.White).FontSize(14);
                                      });
                                });
                            }
                        });

                        // Meta chips: Narudžbenica / Korisnik
                        root.Item().Row(r1 =>
                        {
                            r1.Spacing(10);

                            if (!string.IsNullOrWhiteSpace(k.narudzbenica))
                            {
                                r1.AutoItem().Element(ch =>
                                {
                                    ch.Background(Colors.Grey.Lighten4)
                                      .Border(0.75f, panelBorder)
                                      .PaddingHorizontal(12)
                                      .PaddingVertical(6)
                                      .Text(t =>
                                      {
                                          t.Span("Narudžbenica: ").SemiBold().FontSize(12).FontColor(subtleText);
                                          t.Span(k.narudzbenica!).FontSize(12).FontColor(subtleText);
                                      });
                                });
                            }

                            if (!string.IsNullOrWhiteSpace(displayNameForPdf))
                            {
                                r1.AutoItem().Element(ch =>
                                {
                                    ch.Background(Colors.Grey.Lighten4)
                                      .Border(0.75f, panelBorder)
                                      .PaddingHorizontal(12)
                                      .PaddingVertical(6)
                                      .Text(t =>
                                      {
                                          t.Span("Korisnik: ").SemiBold().FontSize(12).FontColor(subtleText);
                                          t.Span(displayNameForPdf!).FontSize(12).FontColor(subtleText);
                                      });
                                });
                            }
                        });

                        // Datumi i vremena (2 panela)
                        root.Item().Row(grid =>
                        {
                            grid.Spacing(12);

                            grid.RelativeItem().Element(box =>
                            {
                                box.Background(Colors.Grey.Lighten5)
                                   .Border(0.75f, panelBorder)
                                   .Padding(12)
                                   .Column(col =>
                                   {
                                       col.Spacing(8);
                                       col.Item().Text(t => t.Span("Početak").SemiBold().FontSize(13).FontColor(brand));
                                       col.Item().Row(rr =>
                                       {
                                           rr.Spacing(8);
                                           if (!string.IsNullOrWhiteSpace(startDateLabel))
                                           {
                                               rr.AutoItem().Element(tag =>
                                               {
                                                   tag.Background(chipBg)
                                                      .Border(0.75f, panelBorder)
                                                      .PaddingVertical(6).PaddingHorizontal(10)
                                                      .Text(startDateLabel).FontSize(12).FontColor(chipText);
                                               });
                                           }
                                           if (!string.IsNullOrWhiteSpace(startTimeLabel))
                                           {
                                               rr.AutoItem().Element(tag =>
                                               {
                                                   tag.Background(chipBg)
                                                      .Border(0.75f, panelBorder)
                                                      .PaddingVertical(6).PaddingHorizontal(10)
                                                      .Text(startTimeLabel).FontSize(12).FontColor(chipText);
                                               });
                                           }
                                       });
                                   });
                            });

                            grid.RelativeItem().Element(box =>
                            {
                                box.Background(Colors.Grey.Lighten5)
                                   .Border(0.75f, panelBorder)
                                   .Padding(12)
                                   .Column(col =>
                                   {
                                       col.Spacing(8);
                                       col.Item().Text(t => t.Span("Kraj").SemiBold().FontSize(13).FontColor(brand));
                                       col.Item().Row(rr =>
                                       {
                                           rr.Spacing(8);
                                           if (!string.IsNullOrWhiteSpace(endDateLabel))
                                           {
                                               rr.AutoItem().Element(tag =>
                                               {
                                                   tag.Background(chipBg)
                                                      .Border(0.75f, panelBorder)
                                                      .PaddingVertical(6).PaddingHorizontal(10)
                                                      .Text(endDateLabel).FontSize(12).FontColor(chipText);
                                               });
                                           }
                                           if (!string.IsNullOrWhiteSpace(endTimeLabel))
                                           {
                                               rr.AutoItem().Element(tag =>
                                               {
                                                   tag.Background(chipBg)
                                                      .Border(0.75f, panelBorder)
                                                      .PaddingVertical(6).PaddingHorizontal(10)
                                                      .Text(endTimeLabel).FontSize(12).FontColor(chipText);
                                               });
                                           }
                                       });
                                   });
                            });
                        });

                        // Napomena
                        root.Item().Text(t =>
                            t.Span("Molimo čuvajte kartu i QR kod do ulaza.").FontSize(11).FontColor(Colors.Grey.Darken2));

                        // QR panel
                        root.Item().Element(qrPanel =>
                        {
                            qrPanel.Background(brandSoft)
                                   .Border(0.75f, panelBorder)
                                   .Padding(14)
                                   .Column(col =>
                                   {
                                       col.Spacing(10);
                                       col.Item().AlignCenter().Text(t =>
                                           t.Span("QR kod ulaznice").SemiBold().FontSize(16).FontColor(brand));

                                       if (qrBytes != null && qrBytes.Length > 0)
                                       {
                                           col.Item().Element(qrBox =>
                                           {
                                               qrBox.AlignCenter().Width(qrSize).Height(qrSize).Image(qrBytes);
                                           });

                                           if (!string.IsNullOrWhiteSpace(k.narudzbenica))
                                           {
                                               col.Item().AlignCenter().Text(t =>
                                                   t.Span($"#{k.narudzbenica}").FontSize(11).FontColor(Colors.Grey.Darken1));
                                           }
                                       }
                                       else
                                       {
                                           col.Item().Element(empty =>
                                           {
                                               empty.Width(qrSize).Height(qrSize).AlignCenter().AlignMiddle()
                                                    .Text(t => t.Span("QR nije dostupan").FontSize(13).FontColor(Colors.Grey.Darken1));
                                           });
                                       }
                                   });
                        });
                    });

                    p.Footer().AlignCenter().Text(txt =>
                    {
                        txt.Span("© ").FontSize(12);
                        txt.Span(DateTime.Now.Year.ToString()).FontSize(12);
                        txt.Span("  IMI EVENT").FontSize(12);
                    });
                });
            });

            return doc.GeneratePdf();
        }

        // ===== Email bodies (HTML + Text) =====

        private static string H(string? s) => string.IsNullOrEmpty(s) ? "" : WebUtility.HtmlEncode(s);

        private (string text, string html) BuildEmailBodies(KupljenaKarta k, string displayName)
        {
            // App palette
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

            var s = k.sesije?.FirstOrDefault();

            // NOVO: odvojeni datum i vreme
            var (startDateLabel, startTimeLabel) = BuildDateTimePair(s?.datumPocetka, s?.vremePocetka);
            var (endDateLabel,   endTimeLabel)   = BuildDateTimePair(s?.datumKraja,   s?.vremeKraja);

            // Plain text fallback – jasno odvojeni datumi i vremena
            var text =
$@"Pozdrav {displayName},

U prilogu je PDF vaše ulaznice.

Događaj: {k.nazivDogadjaja ?? "Događaj"}
Lokacija: {k.lokacijaDogadjaja ?? "-"}
Datum početka: {(string.IsNullOrWhiteSpace(startDateLabel) ? "-" : startDateLabel)}
Vreme početka: {(string.IsNullOrWhiteSpace(startTimeLabel) ? "-" : startTimeLabel)}
Datum kraja: {(string.IsNullOrWhiteSpace(endDateLabel) ? "-" : endDateLabel)}
Vreme kraja: {(string.IsNullOrWhiteSpace(endTimeLabel) ? "-" : endTimeLabel)}
Tip karte: {k.nazivKarte ?? "-"}
Narudžbenica: {(string.IsNullOrWhiteSpace(k.narudzbenica) ? "-" : "#" + k.narudzbenica)}

Hvala na kupovini i vidimo se na događaju!
IMI Event";

            // HTML (lepše, sa posebnim redovima za datum/vreme)
            var html =
$@"<!doctype html>
<html>
<head>
  <meta charset=""utf-8"">
  <meta name=""viewport"" content=""width=device-width,initial-scale=1"">
  <title>Vaša ulaznica</title>
</head>
<body style=""background:{BG};margin:0;padding:24px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:{TEXT};"">
  <div style=""max-width:680px;margin:0 auto;"">
    <!-- Header -->
    <div style=""text-align:center;margin-bottom:10px;"">
      <div style=""display:inline-block;background:{CHIP};border:1px solid {BORDER};color:{PRIMARY};
                  padding:8px 12px;border-radius:12px;font-weight:700;letter-spacing:.3px"">
        IMI EVENT • E-ULAZNICA
      </div>
    </div>

    <!-- Card -->
    <div style=""background:{CARD};border:1px solid {BORDER};border-radius:16px;box-shadow:0 6px 22px rgba(34,50,77,.07);overflow:hidden"">
      <!-- Brand strip -->
      <div style=""height:6px;background:linear-gradient(90deg,{PRIMARY}, {SKY})""></div>

      <div style=""padding:22px 20px 8px 20px"">
        <h1 style=""margin:0 0 6px;font-size:22px;line-height:1.25;color:{TEXT}"">Pozdrav {H(displayName)} 👋</h1>
        <p style=""margin:0;color:{SUBTEXT}"">Hvala na kupovini! U prilogu je PDF ulaznice. Ispod su detalji:</p>

        {(string.IsNullOrWhiteSpace(k.nazivKarte) ? "" : $@"
        <div style='margin:14px 0 18px'>
          <span style=""display:inline-block;background:{PRIMARY};color:#fff;border-radius:999px;padding:7px 14px;
                         font-weight:800;font-size:12.5px;letter-spacing:.35px"">
            TIP KARTE: {H(k.nazivKarte)}
          </span>
        </div>")}

        <table role=""presentation"" cellspacing=""0"" cellpadding=""0"" style=""width:100%;border-collapse:collapse"">
          <tbody>
            <tr>
              <td style=""width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}"">Događaj</td>
              <td style=""padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}"">{H(k.nazivDogadjaja) ?? "Događaj"}</td>
            </tr>
            {(string.IsNullOrWhiteSpace(k.lokacijaDogadjaja) ? "" : $@"<tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Lokacija</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(k.lokacijaDogadjaja)}</td>
            </tr>")}
            {(string.IsNullOrWhiteSpace(startDateLabel) ? "" : $@"<tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Datum početka</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(startDateLabel)}</td>
            </tr>")}
            {(string.IsNullOrWhiteSpace(startTimeLabel) ? "" : $@"<tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Vreme početka</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(startTimeLabel)}</td>
            </tr>")}
            {(string.IsNullOrWhiteSpace(endDateLabel) ? "" : $@"<tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Datum kraja</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(endDateLabel)}</td>
            </tr>")}
            {(string.IsNullOrWhiteSpace(endTimeLabel) ? "" : $@"<tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Vreme kraja</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(endTimeLabel)}</td>
            </tr>")}
            {(string.IsNullOrWhiteSpace(k.narudzbenica) ? "" : $@"<tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700'>Narudžbenica</td>
              <td style='padding:10px 8px;color:{TEXT}'>#{H(k.narudzbenica)}</td>
            </tr>")}
          </tbody>
        </table>

        <div style=""margin:16px 0 6px;padding:12px;border-radius:12px;background:{SOFT};color:{SUBTEXT};font-size:13px"">
          📎 PDF ulaznice je u prilogu ove poruke. Sačuvajte ulaznicu i QR kod do ulaza.
        </div>

        <div style=""margin:18px 0 4px"">
          <span style=""display:inline-block;background:{ACCENT};color:#111827;font-weight:800;
                         padding:6px 10px;border-radius:10px;letter-spacing:.25px"">Vidimo se! ✨</span>
        </div>
      </div>

      <!-- Footer -->
      <div style=""padding:12px 20px;color:{SUBTEXT};font-size:12px;border-top:1px solid {SOFT}"">
        © {DateTime.Now.Year} IMI Event
      </div>
    </div>
  </div>
</body>
</html>";

            return (text, html);
        }

        // ===== SMTP =====

        private async Task SendEmailAsync(
            string toEmail,
            string subject,
            string bodyText,
            string? bodyHtml,
            byte[] attachment,
            string attachmentName,
            CancellationToken ct)
        {
            var host = _config["Smtp:Host"] ?? "smtp.gmail.com";
            var port = int.TryParse(_config["Smtp:Port"], out var p) ? p : 587;
            var user = _config["Smtp:User"];
            var pass = _config["Smtp:Pass"];
            var fromEmail = _config["Smtp:FromEmail"] ?? user ?? "no-reply@localhost";
            var fromName  = _config["Smtp:FromName"]  ?? "IMI Event";
            var useStartTls = string.Equals(_config["Smtp:UseStartTls"], "true", StringComparison.OrdinalIgnoreCase);

            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(fromName, fromEmail));
            message.To.Add(MailboxAddress.Parse(toEmail));
            message.Subject = subject;

            var builder = new BodyBuilder { TextBody = bodyText };
            if (!string.IsNullOrWhiteSpace(bodyHtml))
                builder.HtmlBody = bodyHtml;

            builder.Attachments.Add(attachmentName, attachment, new ContentType("application", "pdf"));
            message.Body = builder.ToMessageBody();

            using var client = new SmtpClient();
            await client.ConnectAsync(host, port, useStartTls ? SecureSocketOptions.StartTls : SecureSocketOptions.Auto, ct);
            client.AuthenticationMechanisms.Remove("XOAUTH2"); // koristimo App Password / basic auth

            if (!string.IsNullOrWhiteSpace(user))
                await client.AuthenticateAsync(user, pass, ct);

            await client.SendAsync(message, ct);
            await client.DisconnectAsync(true, ct);
        }

        // ===== Helpers (JWT / DB / QR decode / DateTime formatting) =====

        private string? GetUserEmail()
        {
            var u = HttpContext.User;
            return u?.Claims?.FirstOrDefault(c =>
                       c.Type == ClaimTypes.Email ||
                       c.Type.Equals("email", StringComparison.OrdinalIgnoreCase) ||
                       c.Type.Equals("preferred_username", StringComparison.OrdinalIgnoreCase) ||
                       c.Type.Equals("upn", StringComparison.OrdinalIgnoreCase)
                   )?.Value;
        }

        private string GetUserDisplayName(string? fromPayload = null)
        {
            if (!string.IsNullOrWhiteSpace(fromPayload))
                return fromPayload!;

            var u = HttpContext.User;
            var name =
                u?.Claims?.FirstOrDefault(c => c.Type == ClaimTypes.Name)?.Value
                ?? u?.Claims?.FirstOrDefault(c => c.Type.Equals("name", StringComparison.OrdinalIgnoreCase))?.Value
                ?? u?.Claims?.FirstOrDefault(c => c.Type.Equals("given_name", StringComparison.OrdinalIgnoreCase))?.Value
                ?? u?.Claims?.FirstOrDefault(c => c.Type.Equals("preferred_username", StringComparison.OrdinalIgnoreCase))?.Value;

            if (!string.IsNullOrWhiteSpace(name))
                return name!;

            var email = GetUserEmail();
            if (!string.IsNullOrWhiteSpace(email))
            {
                var at = email!.IndexOf('@');
                return at > 0 ? email.Substring(0, at) : email;
            }

            return "korisniče";
        }

        private async Task<(KupljenaKarta? karta, BsonDocument? rawDoc, string key)> FindKartu(string value, CancellationToken ct)
        {
            var key = (value ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(key))
                return (null, null, key);

            // 1) po modelu
            var karta = await _kupljene.Find(x => x.id == key).FirstOrDefaultAsync(ct);

            // 2) po narudžbenici
            if (karta is null)
                karta = await _kupljene.Find(x => x.narudzbenica == key).FirstOrDefaultAsync(ct);

            // 3) raw fallback (uklj. _id)
            BsonDocument? rawDoc = null;
            if (karta is null)
            {
                var ors = new List<FilterDefinition<BsonDocument>>
                {
                    Builders<BsonDocument>.Filter.Eq("id", key),
                    Builders<BsonDocument>.Filter.Eq("Id", key),
                    Builders<BsonDocument>.Filter.Eq("narudzbenica", key),
                    Builders<BsonDocument>.Filter.Eq("Narudzbenica", key),
                };
                if (ObjectId.TryParse(key, out var oid))
                    ors.Add(Builders<BsonDocument>.Filter.Eq("_id", oid));

                rawDoc = await _raw.Find(Builders<BsonDocument>.Filter.Or(ors)).FirstOrDefaultAsync(ct);
                if (rawDoc != null)
                {
                    try { karta = BsonSerializer.Deserialize<KupljenaKarta>(rawDoc); } catch { /* ignore */ }
                }
            }
            else
            {
                rawDoc = await TryLoadRawFor(karta, ct);
            }

            return (karta, rawDoc, key);
        }

        private async Task<BsonDocument?> TryLoadRawFor(KupljenaKarta k, CancellationToken ct)
        {
            if (!string.IsNullOrWhiteSpace(k.id) && ObjectId.TryParse(k.id, out var oid))
                return await _raw.Find(Builders<BsonDocument>.Filter.Eq("_id", oid)).FirstOrDefaultAsync(ct);

            if (!string.IsNullOrWhiteSpace(k.narudzbenica))
                return await _raw.Find(Builders<BsonDocument>.Filter.Eq("narudzbenica", k.narudzbenica))
                                 .FirstOrDefaultAsync(ct);

            if (!string.IsNullOrWhiteSpace(k.id))
                return await _raw.Find(Builders<BsonDocument>.Filter.Eq("id", k.id)).FirstOrDefaultAsync(ct);

            return null;
        }

        private static string? TryExtractQrFromRaw(BsonDocument? doc)
        {
            if (doc is null) return null;

            if (doc.TryGetValue("qrCode", out var v))
            {
                if (v.IsString) return v.AsString;
                if (v.IsBsonBinaryData) return "data:image/png;base64," + Convert.ToBase64String(v.AsBsonBinaryData.Bytes);
            }

            foreach (var n in new[] { "QrCode", "QRCode" })
            {
                if (doc.TryGetValue(n, out var vv))
                {
                    if (vv.IsString) return vv.AsString;
                    if (vv.IsBsonBinaryData) return "data:image/png;base64," + Convert.ToBase64String(vv.AsBsonBinaryData.Bytes);
                }
            }
            return null;
        }

        // ====== Date/Time helpers (sr-Latn-RS) ======

        private static readonly CultureInfo SrLatn = new CultureInfo("sr-Latn-RS");

        private static DateTime? TryParseDateOrDateTime(string? s)
        {
            if (string.IsNullOrWhiteSpace(s)) return null;
            s = s.Trim();

            // 1) generički parse (hvata ISO, "yyyy-MM-dd", itd.)
            if (DateTime.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.AssumeLocal, out var any))
                return any;

            // 2) česti formati
            var formats = new[]
            {
                "yyyy-MM-dd", "dd.MM.yyyy", "yyyy/MM/dd",
                "yyyy-MM-ddTHH:mm", "yyyy-MM-ddTHH:mm:ss", "yyyy-MM-ddTHH:mm:ssZ", "yyyy-MM-ddTHH:mm:ss.fffZ",
                "dd.MM.yyyy. HH:mm", "dd.MM.yyyy HH:mm"
            };

            if (DateTime.TryParseExact(s, formats, CultureInfo.InvariantCulture,
                                       DateTimeStyles.AssumeLocal | DateTimeStyles.AdjustToUniversal, out var dt))
                return dt;

            return null;
        }

        private static DateTime? TryParseTime(string? s)
        {
            if (string.IsNullOrWhiteSpace(s)) return null;
            s = s.Trim();

            // generički pokušaj
            if (DateTime.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.NoCurrentDateDefault, out var any))
                return any;

            var formats = new[] { "H:mm", "HH:mm", "H.mm", "HH.mm", "H:mm:ss", "HH:mm:ss" };
            if (DateTime.TryParseExact(s, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var t))
                return t;

            return null;
        }

        private static string FormatDate(DateTime d) => d.ToString("dd.MM.yyyy", SrLatn);
        private static string FormatTime(DateTime d) => d.ToString("HH:mm", SrLatn);

        private static string FormatDateOrDateTime(DateTime d)
        {
            return d.TimeOfDay.TotalSeconds > 0
                ? d.ToString("dd.MM.yyyy HH:mm", SrLatn)
                : d.ToString("dd.MM.yyyy", SrLatn);
        }

        /// <summary>Vrati lepo formatiran label: "dd.MM.yyyy HH:mm", ili samo datum/vreme ako drugo fali. Ako datum string već sadrži vreme, iskoristi ga.</summary>
        private static string FormatDateTimeLabel(string? dateStr, string? timeStr)
        {
            var d = TryParseDateOrDateTime(dateStr);
            var t = TryParseTime(timeStr);

            if (d == null && t == null) return "";

            // Ako datum već sadrži vreme – iskoristi ga
            if (d != null && d.Value.TimeOfDay.TotalSeconds > 0 && t == null)
                return FormatDateOrDateTime(d.Value);

            if (d != null && t != null)
            {
                var combined = new DateTime(d.Value.Year, d.Value.Month, d.Value.Day, t.Value.Hour, t.Value.Minute, 0);
                return $"{FormatDate(combined)} {FormatTime(combined)}";
            }

            if (d != null) return FormatDateOrDateTime(d.Value);
            if (t != null) return FormatTime(t.Value);

            return "";
        }

        /// <summary>PAR ODVOJENIH LABELA: (Datum, Vreme). Ako je vreme prazno, a datum ima vreme u sebi – izvući vreme iz datuma.</summary>
        private static (string dateLabel, string timeLabel) BuildDateTimePair(string? dateStr, string? timeStr)
        {
            var d = TryParseDateOrDateTime(dateStr);
            var t = TryParseTime(timeStr);

            string dateLabel = "";
            string timeLabel = "";

            if (d != null) dateLabel = FormatDate(d.Value);
            if (t != null) timeLabel = FormatTime(t.Value);
            else if (d != null && d.Value.TimeOfDay.TotalSeconds > 0)
                timeLabel = FormatTime(d.Value);

            return (dateLabel, timeLabel);
        }

        // ====== Base64 decode za QR ======

        // data:image/...;base64,... ili čist base64
        private static bool TryDecodeImageDataUrlOrBase64(string? input, out byte[] bytes)
        {
            bytes = Array.Empty<byte>();
            if (string.IsNullOrWhiteSpace(input)) return false;

            try
            {
                var s = input.Trim();

                var comma = s.IndexOf(',');
                if (s.StartsWith("data:", StringComparison.OrdinalIgnoreCase) && comma >= 0)
                    s = s[(comma + 1)..];

                s = new string(s.Where(c => !char.IsWhiteSpace(c)).ToArray());
                s = s.Replace('-', '+').Replace('_', '/');

                var mod = s.Length % 4;
                if (mod == 2) s += "==";
                else if (mod == 3) s += "=";

                bytes = Convert.FromBase64String(s);
                return bytes.Length > 0;
            }
            catch
            {
                return false;
            }
        }
    }
}
