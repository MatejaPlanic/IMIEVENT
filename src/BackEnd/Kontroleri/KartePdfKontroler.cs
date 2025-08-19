using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;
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

            var mongoConn = _config.GetConnectionString("Mongo") ?? "mongodb://localhost:27017";
            var mongoDb   = _config["MongoDatabase"] ?? "Organizacija";

            var client = new MongoClient(mongoConn);
            _db        = client.GetDatabase(mongoDb);
            _kupljene  = _db.GetCollection<KupljenaKarta>("KupljenaKarta");
            _raw       = _db.GetCollection<BsonDocument>("KupljenaKarta");

            QuestPDF.Settings.License = LicenseType.Community;
            // Ako želiš detaljni layout debug:
            // QuestPDF.Settings.EnableDebugging = true;
        }

        /// <summary>value: id (ObjectId string), narudzbenica ili _id.</summary>
        [HttpGet("stampaj/{value}")]
        public async Task<IActionResult> StampajIzBaze(string value, CancellationToken ct)
        {
            var key = (value ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(key))
                return BadRequest("Nedostaje ID ili narudžbenica.");

            // 1) po modelu
            var karta = await _kupljene.Find(x => x.id == key).FirstOrDefaultAsync(ct);

            // 2) po narudžbenici
            if (karta is null)
                karta = await _kupljene.Find(x => x.narudzbenica == key).FirstOrDefaultAsync(ct);

            // 3) raw fallback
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

            if (karta is null)
                return NotFound("Karta nije pronađena.");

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

        // ===================== PDF: A4 Portrait, podaci gore (veći, sa labelama), kvadratni QR ispod, footer dole =====================

        private byte[] BuildSinglePagePdf(KupljenaKarta k, string? qrString)
        {
            // Uzimamo prvu sesiju (po zahtevu – datumovi moraju da se vide)
            var s = k.sesije?.FirstOrDefault();
            var datumPoc  = s?.datumPocetka ?? "";
            var vremePoc  = s?.vremePocetka ?? "";
            var datumKraj = s?.datumKraja ?? "";
            var vremeKraj = s?.vremeKraja ?? "";

            // Decode QR (data-URL ili base64)
            byte[]? qrBytes = null;
            if (TryDecodeImageDataUrlOrBase64(qrString, out var dec))
                qrBytes = dec;

            // Paleta i stil
            var brand       = Colors.Indigo.Darken2;
            var brandSoft   = Colors.Indigo.Lighten5;
            var chipBg      = Colors.Indigo.Darken1;
            var chipText    = Colors.White;
            var panelBorder = Colors.Grey.Lighten3;
            var subtleText  = Colors.Grey.Darken2;

            // Kontrole dimenzija
            const float qrSize = 280f;   // kvadrat 280×280 – manji QR da podaci budu dominantni

            var doc = Document.Create(d =>
            {
                d.Page(p =>
                {
                    p.Margin(28);
                    p.Size(PageSizes.A4);        // Portrait
                    p.PageColor(Colors.White);
                    p.DefaultTextStyle(x => x.FontSize(12).FontColor(Colors.Black));

                    p.Content().Column(root =>
                    {
                        root.Spacing(12);

                        // ===== Naslov + Lokacija + TIP KARTE (čip desno) =====
                        root.Item().Row(header =>
                        {
                            // Levo: Naziv događaja i Lokacija sa etiketom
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
                                        t.Span("Lokacija: ").SemiBold().FontSize(16).FontColor(subtleText);
                                        t.Span(k.lokacijaDogadjaja!).FontSize(16).FontColor(subtleText);
                                    });
                                }
                            });

                            // Desno: VELIKI čip „TIP KARTE“
                            if (!string.IsNullOrWhiteSpace(k.nazivKarte))
                            {
                                header.AutoItem().Element(ch =>
                                {
                                    ch.Background(chipBg)
                                      .Border(1f, chipBg)
                                      .PaddingVertical(10)
                                      .PaddingHorizontal(16)
                                      .Text(txt =>
                                      {
                                          txt.Span("TIP KARTE: ")
                                             .SemiBold()
                                             .FontColor(chipText)
                                             .FontSize(16);
                                          txt.Span(k.nazivKarte!)
                                             .Bold()
                                             .FontColor(chipText)
                                             .FontSize(18);
                                      });
                                });
                            }
                        });

                        // ===== Info red: Narudžbenica + Korisnik (čipovi) =====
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
                                          t.Span("Narudžbenica: ").SemiBold().FontSize(16).FontColor(subtleText);
                                          t.Span(k.narudzbenica!).FontSize(16).FontColor(subtleText);
                                      });
                                });
                            }

                            if (!string.IsNullOrWhiteSpace(k.username))
                            {
                                r1.AutoItem().Element(ch =>
                                {
                                    ch.Background(Colors.Grey.Lighten4)
                                      .Border(0.75f, panelBorder)
                                      .PaddingHorizontal(12)
                                      .PaddingVertical(6)
                                      .Text(t =>
                                      {
                                          t.Span("Korisnik: ").SemiBold().FontSize(16).FontColor(subtleText);
                                          t.Span(k.username!).FontSize(16).FontColor(subtleText);
                                      });
                                });
                            }
                        });

                        // ===== Vremenski detalji – jasno sa labelama (Početak / Kraj) =====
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
                                       col.Spacing(6);
                                       col.Item().Text(t => t.Span("Početak").SemiBold().FontSize(13).FontColor(brand));
                                       col.Item().Text(t =>
                                           t.Span($"{datumPoc} {vremePoc}".Trim()).FontSize(15));
                                   });
                            });

                            grid.RelativeItem().Element(box =>
                            {
                                box.Background(Colors.Grey.Lighten5)
                                   .Border(0.75f, panelBorder)
                                   .Padding(12)
                                   .Column(col =>
                                   {
                                       col.Spacing(6);
                                       col.Item().Text(t => t.Span("Kraj").SemiBold().FontSize(13).FontColor(brand));
                                       col.Item().Text(t =>
                                           t.Span($"{datumKraj} {vremeKraj}".Trim()).FontSize(15));
                                   });
                            });
                        });

                        // Kratka napomena
                        root.Item().Text(t =>
                            t.Span("Molimo čuvajte kartu do ulaza.")
                             .FontSize(11)
                             .FontColor(Colors.Grey.Darken2));

                        // ===== QR panel (KVADRAT, centriran) =====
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
                                           // Fiksna kvadratna površina za QR (npr. 280×280)
                                           col.Item().Element(qrBox =>
                                           {
                                               qrBox.AlignCenter()
                                                    .Width(qrSize)
                                                    .Height(qrSize)
                                                    .Image(qrBytes);
                                           });

                                           if (!string.IsNullOrWhiteSpace(k.narudzbenica))
                                           {
                                               col.Item().AlignCenter().Text(t =>
                                                   t.Span($"#{k.narudzbenica}")
                                                    .FontSize(11)
                                                    .FontColor(Colors.Grey.Darken1));
                                           }
                                       }
                                       else
                                       {
                                           col.Item().Element(empty =>
                                           {
                                               empty.Width(qrSize)
                                                    .Height(qrSize)
                                                    .AlignCenter()
                                                    .AlignMiddle()
                                                    .Text(t => t.Span("QR nije dostupan").FontSize(13).FontColor(Colors.Grey.Darken1));
                                           });
                                       }
                                   });
                        });
                    });

                    // ===== Footer dole =====
                    p.Footer().AlignCenter().Text(txt =>
                    {
                        txt.Span("© ").FontSize(16);
                        txt.Span(DateTime.Now.Year.ToString()).FontSize(16);
                        txt.Span("  IMIEVENT").FontSize(16);
                    });
                });
            });

            return doc.GeneratePdf();
        }

        // ===================== RAW pomoćnici (samo QR) =====================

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
            catch { return false; }
        }
    }
}
