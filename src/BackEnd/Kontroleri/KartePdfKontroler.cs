using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Security.Claims;
using System.Globalization;
using System.IO;
using System.Text;
using System.Text.Json;
using System.Reflection;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

using MongoDB.Bson;
using MongoDB.Bson.Serialization;
using MongoDB.Bson.IO;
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
using Microsoft.AspNetCore.Hosting;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class KupljenaKartaPdfKontroler : ControllerBase
    {
        private readonly IWebHostEnvironment _env;
        private readonly IMongoDatabase _db;
        private readonly IMongoCollection<KupljenaKarta> _kupljene;
        private readonly IMongoCollection<BsonDocument> _raw;
        private readonly IConfiguration _config;
        private readonly ILogger<KupljenaKartaPdfKontroler> _logger;

        public KupljenaKartaPdfKontroler(IConfiguration config, ILogger<KupljenaKartaPdfKontroler> logger,IWebHostEnvironment env)
        {
            _config = config;
            _logger = logger;
            _env    = env; 

            var mongoConn = _config.GetConnectionString("Mongo") ?? "mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin";
            var mongoDb   = _config["MongoDatabase"] ?? "Organizacija";

            var client = new MongoClient(mongoConn);
            _db        = client.GetDatabase(mongoDb);
            _kupljene  = _db.GetCollection<KupljenaKarta>("KupljenaKarta");
            _raw       = _db.GetCollection<BsonDocument>("KupljenaKarta");

            QuestPDF.Settings.License = LicenseType.Community;

            // Pokušaj da registruješ Montserrat (bez compile zavisnosti od FontManager-a).
            TryRegisterMontserratIfAvailable();
        }

        // ====== FONT (Montserrat) – bez compile grešaka, radi i na starijim QuestPDF verzijama ======
        // Podrži:
        //  - appsettings:  Fonts:Montserrat:Regular / Bold / SemiBold / Medium / Italic  (apsolutne ili relativne putanje)
        //  - folder:       ./fonts/Montserrat-*.ttf  (Regular/Bold/SemiBold/Medium/Italic)
        private void TryRegisterMontserratIfAvailable()
        {
            try
            {
                var questPdfAsm     = typeof(Document).Assembly;
                var fontManagerType = questPdfAsm.GetType("QuestPDF.Infrastructure.FontManager");
                var typefaceType    = questPdfAsm.GetType("QuestPDF.Infrastructure.Typeface");

                if (fontManagerType == null || typefaceType == null)
                {
                    _logger.LogInformation("QuestPDF FontManager/Typeface nije dostupan u ovoj verziji. Nastavljam sa default fontom.");
                    return;
                }

                var fromFile     = typefaceType.GetMethod("FromFile", new[] { typeof(string) });
                var registerFont = fontManagerType.GetMethod("RegisterFont", new[] { typefaceType });
                if (fromFile == null || registerFont == null)
                {
                    _logger.LogInformation("Typeface.FromFile ili FontManager.RegisterFont nisu dostupni. Preskačem registraciju fonta.");
                    return;
                }

                // Kandidati za putanje
                var baseDir = AppContext.BaseDirectory;
                string[] candidates(string name) => new[]
                {
                    _config[$"Fonts:Montserrat:{name}"],
                    Path.Combine(baseDir, "fonts", $"Montserrat-{name}.ttf"),
                    Path.Combine(baseDir, "Fonts", $"Montserrat-{name}.ttf"),
                    Path.Combine(Directory.GetCurrentDirectory(), "fonts", $"Montserrat-{name}.ttf"),
                };

                var faces = new[]
                {
                    ("Regular", candidates("Regular")),
                    ("Medium",  candidates("Medium")),
                    ("SemiBold",candidates("SemiBold")),
                    ("Bold",    candidates("Bold")),
                    ("Italic",  candidates("Italic")),
                };

                int count = 0;
                foreach (var (_, paths) in faces)
                {
                    foreach (var p in paths)
                    {
                        if (string.IsNullOrWhiteSpace(p)) continue;
                        var full = Path.GetFullPath(p);
                        if (!System.IO.File.Exists(full)) continue;

                        var typeface = fromFile.Invoke(null, new object[] { full });
                        registerFont.Invoke(null, new[] { typeface });
                        count++;
                        break; // prva koja postoji
                    }
                }

                if (count > 0)
                    _logger.LogInformation("Montserrat font(ovi) registrovani ({Count}).", count);
                else
                    _logger.LogInformation("Montserrat TTF fajlovi nisu pronađeni. Koristim fallback font.");
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Greška pri registraciji Montserrat fonta (safe to ignore – koristiće se fallback).");
            }
        }

        // ===== Pomocni za lep JSON log =====
        private static readonly JsonSerializerOptions PrettyJson = new()
        {
            WriteIndented = true,
            PropertyNamingPolicy = null
        };

        private void LogModel(string tag, KupljenaKarta karta)
        {
            try
            {
                var json = JsonSerializer.Serialize(karta, PrettyJson);
                _logger.LogInformation("{Tag} MODEL (FromBody):\n{Json}", tag, json);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Serialize KupljenaKarta failed");
            }
        }

        private void LogRaw(string tag, BsonDocument? raw)
        {
            try
            {
                if (raw == null)
                {
                    _logger.LogInformation("{Tag} RAW doc: <null>", tag);
                    return;
                }
                var json = raw.ToJson(new JsonWriterSettings { Indent = true });
                _logger.LogInformation("{Tag} RAW doc:\n{Json}", tag, json);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Serialize RAW doc failed");
            }
        }

        // ===== DEBUG: vrati sirov body onako kako je poslat =====
        [HttpPost("debug-body")]
        public async Task<IActionResult> DebugBody()
        {
            Request.EnableBuffering();
            Request.Body.Position = 0;

            using var reader = new StreamReader(Request.Body, Encoding.UTF8, detectEncodingFromByteOrderMarks: false, leaveOpen: true);
            var raw = await reader.ReadToEndAsync();
            Request.Body.Position = 0;

            _logger.LogInformation("RAW JSON body:\n{raw}", raw);
            return Content(raw, "application/json");
        }

        // ===== PDF endpoints =====

        [HttpGet("stampaj/{value}")]
        public async Task<IActionResult> StampajIzBaze(string value, CancellationToken ct)
        {
            var (karta, rawDoc, key) = await FindKartu(value, ct);
            if (karta is null) return NotFound("Karta nije pronađena.");

            LogModel("STAMPaj", karta);
            LogRaw("STAMPaj", rawDoc);

            string? qrString = !string.IsNullOrWhiteSpace(karta.qrCode) ? karta.qrCode : TryExtractQrFromRaw(rawDoc);

            var pdf = BuildSinglePagePdf(karta, qrString, rawDoc);
            var filenameSafe = (karta.narudzbenica ?? key).Replace("/", "_").Replace("\\", "_");
            return File(pdf, "application/pdf", $"karta_{filenameSafe}.pdf");
        }

        [HttpPost("preview")]
        public IActionResult Preview([FromBody] KupljenaKarta karta)
        {
            if (karta is null)
                return BadRequest("Nedostaje telo zahteva.");

            LogModel("PREVIEW", karta);

            var pdf  = BuildSinglePagePdf(karta, karta.qrCode, null); // preview nema rawDoc
            var name = !string.IsNullOrWhiteSpace(karta.narudzbenica)
                ? $"karta_{karta.narudzbenica}.pdf"
                : (!string.IsNullOrWhiteSpace(karta.id) ? $"karta_{karta.id}.pdf" : "karta_preview.pdf");

            return File(pdf, "application/pdf", name);
        }

        // ===== Email endpoints =====

        [HttpPost("posalji-sebi/{value}")]
        public async Task<IActionResult> PosaljiSebi(string value, CancellationToken ct)
        {
            var email = GetUserEmail();
            if (string.IsNullOrWhiteSpace(email))
                return BadRequest("Nije moguće utvrditi email korisnika iz tokena.");

            var (karta, rawDoc, key) = await FindKartu(value, ct);
            if (karta is null) return NotFound("Karta nije pronađena.");

            LogModel("MAIL/stampaj", karta);
            LogRaw("MAIL/stampaj", rawDoc);

            string? qrString = !string.IsNullOrWhiteSpace(karta.qrCode) ? karta.qrCode : TryExtractQrFromRaw(rawDoc);
            var pdf = BuildSinglePagePdf(karta, qrString, rawDoc);

            var filenameSafe = (karta.narudzbenica ?? key).Replace("/", "_").Replace("\\", "_");
            var subject = $"Vaša karta #{karta.narudzbenica ?? karta.id ?? key}";
            var displayName = GetUserDisplayName(karta.username);
            var (textBody, htmlBody) = BuildEmailBodies(karta, displayName, rawDoc);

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

        [HttpPost("posalji-sebi-preview")]
        public async Task<IActionResult> PosaljiSebiPreview([FromBody] KupljenaKarta karta, CancellationToken ct)
        {
            var email = GetUserEmail();
            if (string.IsNullOrWhiteSpace(email))
                return BadRequest("Nije moguće utvrditi email korisnika iz tokena.");

            if (karta is null)
                return BadRequest("Nedostaje telo zahteva.");

            LogModel("MAIL/preview", karta);

            var pdf = BuildSinglePagePdf(karta, karta.qrCode, null); // nema rawDoc

            var filenameSafe = (karta.narudzbenica ?? karta.id ?? "karta_preview").Replace("/", "_").Replace("\\", "_");
            var subject = $"Vaša karta #{karta.narudzbenica ?? karta.id ?? "preview"}";
            var displayName = GetUserDisplayName(karta.username);
            var (textBody, htmlBody) = BuildEmailBodies(karta, displayName, null);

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

        // ===== PDF layout (jedna strana, moderan izgled) =====
        // ===== PDF layout (jedna strana, čist raspored) =====
// ===== PDF layout (jedna A4 strana, stil sa screenshota + logo + Montserrat) =====
private byte[] BuildSinglePagePdf(KupljenaKarta k, string? qrString, BsonDocument? rawDoc = null)
{
    var s = k.sesije?.FirstOrDefault();

    string startDateStr = s?.datumPocetka ?? GetRawSesijaString(rawDoc, "datumPocetka");
    string endDateStr   = s?.datumKraja    ?? GetRawSesijaString(rawDoc, "datumKraja");
    string startTimeStr = s?.vremePocetka  ?? GetRawSesijaString(rawDoc, "vremePocetka");
    string endTimeStr   = s?.vremeKraja    ?? GetRawSesijaString(rawDoc, "vremeKraja");

    var (startDateLabel, startTimeLabel) = MakeDateTimeLabels(startDateStr, startTimeStr);
    var (endDateLabel,   endTimeLabel)   = MakeDateTimeLabels(endDateStr,   endTimeStr);

    // QR
    byte[]? qrBytes = null;
    if (TryDecodeImageDataUrlOrBase64(qrString, out var dec))
        qrBytes = dec;

    // Logo (ako postoji u configu)
    var logoBytes = LoadLogoBytes();
    bool hasLogo = logoBytes is { Length: > 0 };

    // Paleta
    var brand      = Colors.Indigo.Darken2;
    var brandBar   = Colors.Indigo.Darken1;
    var labelText  = Colors.Grey.Darken2;
    var cardBorder = Colors.Grey.Lighten3;
    var chipBg     = Colors.Grey.Lighten5;
    var panelBg    = Colors.Indigo.Lighten5;

    string displayName = string.IsNullOrWhiteSpace(k.username) ? GetUserDisplayName() : k.username;
    string ND(string x) => string.IsNullOrWhiteSpace(x) ? "-" : x;

    var doc = Document.Create(d =>
    {
        d.Page(p =>
        {
            p.Size(PageSizes.A4);
            p.Margin(26);
            p.PageColor(Colors.White);
            p.DefaultTextStyle(x => x.FontFamily("Montserrat").FontSize(12).FontColor(Colors.Black));

            p.Content().Column(root =>
            {
                root.Spacing(12);

                // ===== Header: logo + naslov + lokacija
                root.Item().Row(r =>
                {
                    r.Spacing(10);

                    r.AutoItem().Width(48).Height(48).AlignMiddle().AlignCenter().Element(box =>
                    {
                        if (hasLogo)
                            box.Image(logoBytes!).FitArea();
                        else
                            box.Container().Border(0.6f, cardBorder).Background(Colors.White)
                               .AlignCenter().AlignMiddle()
                               .Text("IMI").Bold().FontSize(16).FontColor(brand);
                    });

                    r.RelativeItem().Column(c =>
                    {
                        c.Item().Text(t =>
                        {
                            t.Span(k.nazivDogadjaja ?? "Događaj").Bold().FontSize(26).FontColor(brand);
                        });
                        if (!string.IsNullOrWhiteSpace(k.lokacijaDogadjaja))
                        {
                            c.Item().Text(t =>
                            {
                                t.Span("Lokacija: ").SemiBold().FontColor(labelText);
                                t.Span(k.lokacijaDogadjaja!).FontColor(labelText);
                            });
                        }
                    });
                });

                // ===== TIP KARTE “traka”
                if (!string.IsNullOrWhiteSpace(k.nazivKarte))
                {
                    root.Item().Element(ch =>
                    {
                        ch.Background(brandBar).Border(1, brandBar)
                          .PaddingVertical(8).PaddingHorizontal(12)
                          .Text(txt =>
                          {
                              txt.Span("TIP KARTE: ").SemiBold().FontColor(Colors.White).FontSize(12);
                              txt.Span(k.nazivKarte!).Bold().FontColor(Colors.White).FontSize(14);
                          });
                    });
                }

                // ===== Info “tagovi” (Narudžbenica, Korisnik)
                root.Item().Column(meta =>
                {
                    meta.Spacing(6);

                    if (!string.IsNullOrWhiteSpace(k.narudzbenica))
                        meta.Item().Element(tag =>
                            tag.Background(Colors.Grey.Lighten5).Border(0.75f, cardBorder)
                               .PaddingVertical(7).PaddingHorizontal(10)
                               .Text($"Narudžbenica: {k.narudzbenica}").FontSize(12).FontColor(labelText));

                    if (!string.IsNullOrWhiteSpace(displayName))
                        meta.Item().Element(tag =>
                            tag.Background(Colors.Grey.Lighten5).Border(0.75f, cardBorder)
                               .PaddingVertical(7).PaddingHorizontal(10)
                               .Text($"Korisnik: {displayName}").FontSize(12).FontColor(labelText));
                });

                // ===== Početak / Kraj (dva boxa u redu)
                root.Item().Row(grid =>
                {
                    grid.Spacing(10);

                    void TimeBox(string title, string dLabel, string tLabel)
                    {
                        grid.RelativeItem().Element(box =>
                        {
                            box.Background(Colors.White).Border(0.75f, cardBorder).Padding(12)
                               .Column(col =>
                               {
                                   col.Spacing(8);
                                   col.Item().Text(title).SemiBold().FontSize(13).FontColor(brand);

                                   col.Item().Row(r =>
                                   {
                                       r.Spacing(8);
                                       r.AutoItem().Text("Datum").SemiBold().FontSize(11).FontColor(labelText);
                                       r.RelativeItem().AlignRight().Text(ND(dLabel)).FontSize(12);
                                   });

                                   col.Item().Row(r =>
                                   {
                                       r.Spacing(8);
                                       r.AutoItem().Text("Vreme").SemiBold().FontSize(11).FontColor(labelText);
                                       r.RelativeItem().AlignRight().Text(ND(tLabel)).FontSize(12);
                                   });
                               });
                        });
                    }

                    TimeBox("Početak", startDateLabel, startTimeLabel);
                    TimeBox("Kraj",    endDateLabel,   endTimeLabel);
                });

                // Napomena
                root.Item().Text(t =>
                    t.Span("Sačuvajte kartu i QR kod do ulaza.").FontSize(11).FontColor(labelText));

                // ===== QR panel preko cele širine
                root.Item().Element(panel =>
                {
                    panel.Background(panelBg).Border(0.75f, cardBorder).Padding(14)
                         .Column(col =>
                         {
                             col.Spacing(10);
                             col.Item().AlignCenter().Text("QR kod ulaznice").SemiBold().FontSize(16).FontColor(brand);

                             if (qrBytes != null && qrBytes.Length > 0)
                             {
                                 col.Item().AlignCenter().Container()
                                    .Width(260).Height(260) // fiksna površina bez konflikta
                                    .Border(0.75f, cardBorder).Padding(8)
                                    .Image(qrBytes).FitArea();

                                 if (!string.IsNullOrWhiteSpace(k.narudzbenica))
                                     col.Item().AlignCenter().Text($"#{k.narudzbenica}")
                                        .FontSize(11).FontColor(Colors.Grey.Darken1);
                             }
                             else
                             {
                                 col.Item().Container().Width(260).Height(260)
                                   .AlignCenter().AlignMiddle()
                                   .Text("QR nije dostupan").FontSize(12).FontColor(Colors.Grey.Darken1);
                             }
                         });
                });
            });

            // Footer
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

        // ===== Email bodies (sa preheaderom i logoom) =====

        private static string H(string? s) => string.IsNullOrEmpty(s) ? "" : WebUtility.HtmlEncode(s);

        private (string text, string html) BuildEmailBodies(KupljenaKarta k, string displayName, BsonDocument? rawDoc)
        {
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

            string startDateStr = s?.datumPocetka ?? GetRawSesijaString(rawDoc, "datumPocetka");
            string endDateStr   = s?.datumKraja    ?? GetRawSesijaString(rawDoc, "datumKraja");
            string startTimeStr = s?.vremePocetka  ?? GetRawSesijaString(rawDoc, "vremePocetka");
            string endTimeStr   = s?.vremeKraja    ?? GetRawSesijaString(rawDoc, "vremeKraja");

            var (startDateLabel, startTimeLabel) = MakeDateTimeLabels(startDateStr, startTimeStr);
            var (endDateLabel,   endTimeLabel)   = MakeDateTimeLabels(endDateStr,   endTimeStr);

            string ND(string x) => string.IsNullOrWhiteSpace(x) ? "-" : x;

            var preheader = $"E-ulaznica: {k.nazivDogadjaja ?? "Događaj"} • {ND(startDateLabel)} {ND(startTimeLabel)}";

            // Logo za email (inline base64 slika ako postoji)
            var logo = LoadLogoBytes();
            if (logo != null && logo.Length > 0 && !string.IsNullOrWhiteSpace(builder.HtmlBody))
            {
                var img = builder.LinkedResources.Add("imi-logo.png", logo, new ContentType("image", "png"));
                img.ContentId = "imi-logo";
                img.ContentDisposition = new ContentDisposition(ContentDisposition.Inline);
                // ne moraš da podešavaš ContentTransferEncoding (izbegava CS1061 grešku)
            }

            var text =
$@"Pozdrav {displayName},

U prilogu je PDF vaše ulaznice.

Događaj: {k.nazivDogadjaja ?? "Događaj"}
Lokacija: {k.lokacijaDogadjaja ?? "-"}
Datum početka: {ND(startDateLabel)}
Vreme početka: {ND(startTimeLabel)}
Datum kraja: {ND(endDateLabel)}
Vreme kraja: {ND(endTimeLabel)}
Tip karte: {k.nazivKarte ?? "-"}
Narudžbenica: {(string.IsNullOrWhiteSpace(k.narudzbenica) ? "-" : "#" + k.narudzbenica)}

Hvala na kupovini i vidimo se na događaju!
IMI Event";

            var html =
$@"<!doctype html>
<html>
<head>
  <meta charset=""utf-8"">
  <meta name=""viewport"" content=""width=device-width,initial-scale=1"">
  <title>Vaša ulaznica</title>
  <!-- Preheader (snippet u inboxu) -->
  <style> .preheader {{ display:none!important; visibility:hidden; opacity:0; color:transparent; height:0; width:0; overflow:hidden; }} </style>
</head>
<body style=""background:{BG};margin:0;padding:0;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:{TEXT};"">
  <div class=""preheader"">{H(preheader)}</div>

  <div style=""max-width:720px;margin:0 auto;padding:24px"">
    <!-- Header sa logoom -->
    <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""margin-bottom:12px"">
      <tr>
        <td style=""text-align:left;vertical-align:middle"">
          {(logoDataUri is null
              ? $@"<div style='display:inline-block;padding:8px 12px;border-radius:10px;background:{CHIP};border:1px solid {BORDER};color:{PRIMARY};font-weight:800;letter-spacing:.3px'>IMI EVENT</div>"
              : $@"<img src=""cid:imi-logo"" alt=""IMI EVENT"" style=""height:36px;display:block""/>")}
        </td>
        <td style=""text-align:right;vertical-align:middle"">
          <div style=""display:inline-block;background:{CHIP};border:1px solid {BORDER};color:{PRIMARY};
                      padding:8px 12px;border-radius:12px;font-weight:700;letter-spacing:.3px"">
            E-ULAZNICA
          </div>
        </td>
      </tr>
    </table>

    <!-- Card -->
    <div style=""background:{CARD};border:1px solid {BORDER};border-radius:16px;box-shadow:0 6px 22px rgba(34,50,77,.07);overflow:hidden"">
      <div style=""height:6px;background:linear-gradient(90deg,{PRIMARY}, {SKY})""></div>

      <div style=""padding:22px 20px 12px 20px"">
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
              <td style=""padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}"">{(string.IsNullOrWhiteSpace(k.nazivDogadjaja) ? "Događaj" : H(k.nazivDogadjaja))}</td>
            </tr>
            {(string.IsNullOrWhiteSpace(k.lokacijaDogadjaja) ? "" : $@"<tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Lokacija</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(k.lokacijaDogadjaja)}</td>
            </tr>")}
            <tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Datum početka</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(ND(startDateLabel))}</td>
            </tr>
            <tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Vreme početka</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(ND(startTimeLabel))}</td>
            </tr>
            <tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Datum kraja</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(ND(endDateLabel))}</td>
            </tr>
            <tr>
              <td style='width:34%;padding:10px 8px;color:{SUBTEXT};font-weight:700;border-bottom:1px solid {SOFT}'>Vreme kraja</td>
              <td style='padding:10px 8px;color:{TEXT};border-bottom:1px solid {SOFT}'>{H(ND(endTimeLabel))}</td>
            </tr>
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
            client.AuthenticationMechanisms.Remove("XOAUTH2");

            if (!string.IsNullOrWhiteSpace(user))
                await client.AuthenticateAsync(user, pass, ct);

            await client.SendAsync(message, ct);
            await client.DisconnectAsync(true, ct);
        }

        // ===== Helpers (JWT / DB / QR decode / DateTime formatting / Logo) =====

        private byte[]? LoadLogoBytes()
        {
            try
            {
                // 1) ako je u configu base64 (Brand:LogoBase64)
                var b64 = _config["Brand:LogoBase64"];
                if (!string.IsNullOrWhiteSpace(b64) &&
                    TryDecodeImageDataUrlOrBase64(b64, out var bytesFromB64) &&
                    bytesFromB64.Length > 0)
                    return bytesFromB64;

                // 2) ako je u configu putanja (Brand:LogoPath)
                var cfgPath = _config["Brand:LogoPath"];
                if (!string.IsNullOrWhiteSpace(cfgPath))
                {
                    // dozvoli kratku putanju relativnu na wwwroot (npr. "branding/logo.png")
                    string full =
                        Path.IsPathRooted(cfgPath)
                            ? cfgPath
                            : Path.Combine(_env.WebRootPath ?? Directory.GetCurrentDirectory(), cfgPath);

                    if (System.IO.File.Exists(full))
                        return System.IO.File.ReadAllBytes(full);
                }

                // 3) podrazumevani fallback: wwwroot/branding/logo.png
                var fallback = Path.Combine(_env.WebRootPath ?? Directory.GetCurrentDirectory(),
                                            "branding", "logo.png");
                if (System.IO.File.Exists(fallback))
                    return System.IO.File.ReadAllBytes(fallback);
            }
            catch
            {
                // ignore
            }
            return null;
        }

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

            var karta = await _kupljene.Find(x => x.id == key).FirstOrDefaultAsync(ct);

            if (karta is null)
                karta = await _kupljene.Find(x => x.narudzbenica == key).FirstOrDefaultAsync(ct);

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

            if (DateTime.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.AssumeLocal, out var any))
                return any;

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

            if (DateTime.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.NoCurrentDateDefault, out var any))
                return any;

            var formats = new[] { "H:mm", "HH:mm", "H.mm", "HH.mm", "H:mm:ss", "HH:mm:ss" };
            if (DateTime.TryParseExact(s, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var t))
                return t;

            return null;
        }

        private static string FormatDate(DateTime d) => d.ToString("dd.MM.yyyy", SrLatn);
        private static string FormatTime(DateTime d) => d.ToString("HH:mm", SrLatn);

        private static string FormatDateOnlyString(string raw) => raw;

        private static string FormatTimeOnlyString(string raw)
        {
            if (TimeSpan.TryParse(raw, out var ts))
                return new DateTime(1, 1, 1, ts.Hours, ts.Minutes, 0).ToString("HH:mm", SrLatn);
            return raw;
        }

        private static (string dateLabel, string timeLabel) MakeDateTimeLabels(string? dateStr, string? timeStr)
        {
            string dateLabel = "";
            string timeLabel = "";

            var d = TryParseDateOrDateTime(dateStr);
            var t = TryParseTime(timeStr);

            if (d != null) dateLabel = FormatDate(d.Value);
            if (t != null) timeLabel = FormatTime(t.Value);

            if (string.IsNullOrWhiteSpace(dateLabel) && !string.IsNullOrWhiteSpace(dateStr))
                dateLabel = FormatDateOnlyString(dateStr.Trim());
            if (string.IsNullOrWhiteSpace(timeLabel) && !string.IsNullOrWhiteSpace(timeStr))
                timeLabel = FormatTimeOnlyString(timeStr.Trim());

            return (dateLabel, timeLabel);
        }

        /// <summary>
        /// Pročitaj string iz raw sesije[0], podržava:
        ///  - različit casing (DatumPocetka),
        ///  - BsonDateTime (datum: yyyy-MM-dd, vreme: HH:mm),
        ///  - epoch seconds/millis,
        ///  - fallback ToString().
        /// </summary>
        private static string? GetRawSesijaString(BsonDocument? raw, string key)
        {
            if (raw == null) return null;
            try
            {
                if (!raw.TryGetValue("sesije", out var arr) || !arr.IsBsonArray) return null;
                var first = arr.AsBsonArray.FirstOrDefault();
                if (first == null || !first.IsBsonDocument) return null;
                var doc = first.AsBsonDocument;

                var names = new[] { key, char.ToUpperInvariant(key[0]) + key.Substring(1) };
                foreach (var name in names)
                {
                    if (!doc.TryGetValue(name, out var v)) continue;

                    if (v.IsString) return v.AsString?.Trim();

                    if (v.IsBsonDateTime)
                    {
                        var isTime = name.IndexOf("vreme", StringComparison.OrdinalIgnoreCase) >= 0;
                        var dt = v.AsBsonDateTime.ToLocalTime();
                        return isTime ? dt.ToString("HH:mm") : dt.ToString("yyyy-MM-dd");
                    }

                    if (v.IsInt64 || v.IsInt32 || v.IsDouble || v.IsDecimal128)
                    {
                        var isTime = name.IndexOf("vreme", StringComparison.OrdinalIgnoreCase) >= 0;
                        double n = v.IsDecimal128 ? (double)v.AsDecimal128 : v.ToDouble();
                        DateTimeOffset dto;
                        if (n > 1e12) dto = DateTimeOffset.FromUnixTimeMilliseconds((long)n);
                        else if (n > 1e9) dto = DateTimeOffset.FromUnixTimeSeconds((long)n);
                        else return v.ToString();

                        var dt = dto.LocalDateTime;
                        return isTime ? dt.ToString("HH:mm") : dt.ToString("yyyy-MM-dd");
                    }

                    return v.ToString();
                }
                return null;
            }
            catch { return null; }
        }

        // ====== Base64 decode za QR i logo ======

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
