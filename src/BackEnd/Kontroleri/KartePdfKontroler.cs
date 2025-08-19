using BackEnd.DTO;
using DTO.Karta;
using System;
using System.Linq;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using DTO.Karta;
using Microsoft.AspNetCore.Mvc;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    public class KartePdfKontroler : ControllerBase
    {
        public KartePdfKontroler()
        {
            QuestPDF.Settings.License = LicenseType.Community;
        }

        [HttpPost("stampaj")]
        public IActionResult Stampaj([FromBody] Karta karta, CancellationToken ct)
        {
            var pdf = BuildPdf(karta);
            var fileName = $"karta_{(string.IsNullOrWhiteSpace(karta.id) ? "preview" : karta.id)}.pdf";
            return File(pdf, "application/pdf", fileName);
        }

        private static byte[] BuildPdf(Karta karta)
        {
            var sesijeInfo = karta.sesije != null && karta.sesije.Any()
                ? JsonSerializer.Serialize(karta.sesije.First())
                : null;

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
                            col.Item().Text(karta.naziv ?? "Dogadjaj").Bold().FontSize(14);

                            if (!string.IsNullOrWhiteSpace(sesijeInfo))
                                col.Item().Text(t =>
                                {
                                    t.Span("Sesija: ").SemiBold();
                                    t.Span(sesijeInfo!);
                                });

                            col.Item().Text(t =>
                            {
                                t.Span("Cena: ").SemiBold();
                                t.Span(karta.besplatna ? "Besplatna" : (karta.cena ?? ""));
                            });

                            if (karta.dostupneKarte.HasValue)
                                col.Item().Text(t =>
                                {
                                    t.Span("Dostupne karte: ").SemiBold();
                                    t.Span(karta.dostupneKarte.Value.ToString());
                                });

                            if (!string.IsNullOrWhiteSpace(karta.id))
                                col.Item()
                                   .DefaultTextStyle(s => s.FontSize(10))
                                   .Text(t => { t.Span("ID karte: ").SemiBold(); t.Span(karta.id!); });

                            col.Item().PaddingTop(6).LineHorizontal(0.5f);
                            col.Item()
                               .DefaultTextStyle(s => s.FontSize(9).FontColor(Colors.Grey.Darken2))
                               .Text("Čuvajte kartu do ulaza.");
                        });

                        row.ConstantItem(150).Border(1).Padding(6).Column(col =>
                        {
                            if (TryDecodeBase64(karta.QrImageBase64, out var bytes))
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
            catch { return false; }
        }
    }
}
