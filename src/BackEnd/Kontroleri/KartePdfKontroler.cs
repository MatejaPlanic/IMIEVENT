using System;
using System.Linq;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;
using DTO.Kupljena;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Microsoft.AspNetCore.Authorization;

namespace BackEnd.Kontroleri
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class KupljenaKartaPdfKontroler : ControllerBase
    {
        private readonly IMongoCollection<KupljenaKarta> _kupljene;

        public KupljenaKartaPdfKontroler()
        {
            var client = new MongoClient("mongodb://localhost:27017");
            var db = client.GetDatabase("Organizacija");
            _kupljene = db.GetCollection<KupljenaKarta>("KupljenaKarta");
            QuestPDF.Settings.License = LicenseType.Community;
        }

        [HttpGet("stampaj/{id}")]
        public async Task<IActionResult> StampajIzBaze(string id, CancellationToken ct)
        {
            var karta = await _kupljene.Find(x => x.id == id).FirstOrDefaultAsync(ct);
            if (karta is null) return NotFound("Karta nije pronađena.");
            var pdf = BuildPdf(karta);
            return File(pdf, "application/pdf", $"karta_{id}.pdf");
        }

        [HttpPost("preview")]
        public IActionResult Preview([FromBody] KupljenaKarta karta)
        {
            var pdf = BuildPdf(karta);
            var name = string.IsNullOrWhiteSpace(karta.id) ? "karta_preview.pdf" : $"karta_{karta.id}.pdf";
            return File(pdf, "application/pdf", name);
        }

        private static byte[] BuildPdf(KupljenaKarta k)
        {
            var s = k.sesije?.FirstOrDefault();
            var datumPoc = s?.datumPocetka ?? "";
            var vremePoc = s?.vremePocetka ?? "";
            var datumKraj = s?.datumKraja ?? "";
            var vremeKraj = s?.vremeKraja ?? "";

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
                            col.Item().Text(k.nazivDogadjaja ?? "Događaj").Bold().FontSize(14);

                            if (!string.IsNullOrWhiteSpace(k.lokacijaDogadjaja))
                                col.Item().Text(t => { t.Span("Lokacija: ").SemiBold(); t.Span(k.lokacijaDogadjaja!); });

                            if (!string.IsNullOrWhiteSpace(datumPoc) || !string.IsNullOrWhiteSpace(vremePoc))
                                col.Item().Text(t =>
                                {
                                    t.Span("Početak: ").SemiBold();
                                    t.Span($"{datumPoc} {vremePoc}".Trim());
                                });

                            if (!string.IsNullOrWhiteSpace(datumKraj) || !string.IsNullOrWhiteSpace(vremeKraj))
                                col.Item().Text(t =>
                                {
                                    t.Span("Kraj: ").SemiBold();
                                    t.Span($"{datumKraj} {vremeKraj}".Trim());
                                });

                            if (!string.IsNullOrWhiteSpace(k.nazivKarte))
                                col.Item().Text(t => { t.Span("Tip karte: ").SemiBold(); t.Span(k.nazivKarte!); });

                            if (!string.IsNullOrWhiteSpace(k.username))
                                col.Item().Text(t => { t.Span("Korisnik: ").SemiBold(); t.Span(k.username!); });

                            if (!string.IsNullOrWhiteSpace(k.narudzbenica))
                                col.Item().Text(t => { t.Span("Narudžbenica: ").SemiBold(); t.Span(k.narudzbenica!); });

                            if (!string.IsNullOrWhiteSpace(k.idDogadjaja))
                                col.Item().DefaultTextStyle(s1 => s1.FontSize(10))
                                         .Text(t => { t.Span("ID događaja: ").SemiBold(); t.Span(k.idDogadjaja!); });

                            if (!string.IsNullOrWhiteSpace(k.id))
                                col.Item().DefaultTextStyle(s1 => s1.FontSize(10))
                                         .Text(t => { t.Span("ID karte: ").SemiBold(); t.Span(k.id!); });

                            col.Item().PaddingTop(6).LineHorizontal(0.5f);
                            col.Item().DefaultTextStyle(s1 => s1.FontSize(9).FontColor(Colors.Grey.Darken2))
                                     .Text("Čuvajte kartu do ulaza.");
                        });

                        row.ConstantItem(150).Border(1).Padding(6).Column(col =>
                        {
                            if (TryDecodeBase64(k.qrCode, out var bytes))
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
                var s = input;
                var comma = s.IndexOf(',');
                if (comma >= 0) s = s[(comma + 1)..];
                bytes = Convert.FromBase64String(s);
                return true;
            }
            catch { return false; }
        }
    }
}
