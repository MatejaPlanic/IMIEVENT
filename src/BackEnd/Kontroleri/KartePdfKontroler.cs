using BackEnd.DTO;
using DTO.Karta;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class KartePdfKontroler : ControllerBase
    {
        private readonly IMongoCollection<Karta> _karte;

        public KartePdfKontroler()
        {
            var client = new MongoClient("mongodb://localhost:27017");
            var db = client.GetDatabase("Organizacija");
            _karte = db.GetCollection<Karta>("Karta");
            QuestPDF.Settings.License = LicenseType.Community;
        }

        [HttpGet("stampaj/{kartaId}")]
        public async Task<IActionResult> StampajIzBaze(string kartaId, CancellationToken ct)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "";
            var karta = await _karte.Find(x => x.Id == kartaId).FirstOrDefaultAsync(ct);
            if (karta is null) return NotFound("Karta nije pronađena.");
            if (!string.IsNullOrEmpty(karta.KupacId) && karta.KupacId != userId) return Forbid();

            var pdf = BuildPdf(
                karta.NazivDogadjaja,
                karta.Lokacija,
                karta.DatumVreme,
                karta.Sediste ?? "",
                karta.Cena,
                karta.QrImageBase64,
                karta.Id,
                karta.KupacId,
                karta.DogadjajId
            );

            return File(pdf, "application/pdf", $"karta_{kartaId}.pdf");
        }

        [HttpPost("preview")]
        public IActionResult Preview([FromBody] StampanjeJedneKarteDTO dto)
        {
            var pdf = BuildPdf(
                dto.NazivDogadjaja,
                dto.Lokacija,
                dto.DatumVreme,
                dto.Sediste ?? "",
                dto.Cena,
                dto.QrImageBase64,
                dto.KartaId,
                dto.KupacId,
                dto.DogadjajId
            );

            return File(pdf, "application/pdf", "karta_preview.pdf");
        }

        private static byte[] BuildPdf(
            string naziv,
            string lokacija,
            DateTime datumVreme,
            string sediste,
            decimal cena,
            string? qrBase64,
            string? kartaId,
            string? kupacId,
            string? dogadjajId)
        {
            return Document.Create(doc =>
            {
                doc.Page(page =>
                {
                    page.Margin(20);
                    page.Size(PageSizes.A6.Landscape());
                    page.DefaultTextStyle(x => x.FontSize(11));

                    page.Content().Row(row =>
                    {
                        row.RelativeItem().Column(col =>
                        {
                            col.Spacing(6);
                            col.Item().Text("ULAZNICA").SemiBold().FontSize(20);
                            col.Item().Text(naziv).Bold().FontSize(14);

                            col.Item().Text(t =>
                            {
                                t.Span("Datum/Vreme: ").SemiBold();
                                t.Span(datumVreme.ToString("dd.MM.yyyy. HH:mm"));
                            });

                            col.Item().Text(t =>
                            {
                                t.Span("Lokacija: ").SemiBold();
                                t.Span(lokacija);
                            });

                            if (!string.IsNullOrWhiteSpace(sediste))
                                col.Item().Text(t =>
                                {
                                    t.Span("Sedište: ").SemiBold();
                                    t.Span(sediste);
                                });

                            col.Item().Text(t =>
                            {
                                t.Span("Cena: ").SemiBold();
                                t.Span($"{cena:0.00} RSD");
                            });

                            if (!string.IsNullOrWhiteSpace(kartaId))
                                col.Item()
                                   .DefaultTextStyle(s => s.FontSize(10))
                                   .Text(t => { t.Span("ID karte: ").SemiBold(); t.Span(kartaId!); });

                            if (!string.IsNullOrWhiteSpace(kupacId))
                                col.Item()
                                   .DefaultTextStyle(s => s.FontSize(10))
                                   .Text(t => { t.Span("KupacId: ").SemiBold(); t.Span(kupacId!); });

                            if (!string.IsNullOrWhiteSpace(dogadjajId))
                                col.Item()
                                   .DefaultTextStyle(s => s.FontSize(10))
                                   .Text(t => { t.Span("DogadjajId: ").SemiBold(); t.Span(dogadjajId!); });

                            col.Item().PaddingTop(6).LineHorizontal(0.5f);

                            col.Item()
                               .DefaultTextStyle(s => s.FontSize(9).FontColor(Colors.Grey.Darken2))
                               .Text("Čuvajte kartu do ulaza. Organizator može skenirati QR kod.");
                        });

                        row.ConstantItem(150).Border(1).Padding(6).Column(col =>
                        {
                            if (TryDecodeBase64(qrBase64, out var bytes))
                                col.Item().AlignCenter().Image(bytes).FitArea();
                            else
                                col.Item().Height(120).AlignCenter().AlignMiddle().Text("QR kod").FontSize(16).Light();
                        });
                    });
                });
            }).GeneratePdf();
        }

        private static bool TryDecodeBase64(string? input, out byte[] bytes)
        {
            bytes = Array.Empty<byte>();
            if (string.IsNullOrWhiteSpace(input)) return false;

            try
            {
                var b64 = input;
                var comma = b64.IndexOf(',');
                if (comma >= 0) b64 = b64[(comma + 1)..];
                bytes = Convert.FromBase64String(b64);
                return true;
            }
            catch
            {
                return false;
            }
        }
    }
}
