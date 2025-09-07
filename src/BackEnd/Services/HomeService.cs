using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using BackEnd.DTO;
using RadSaBazom;                  // ← tvoja klasa KonekcijaiRadSaBazom
// NIKAKAV using Microsoft.Data;    // ← ukloni ako si ga imao

namespace BackEnd.Services
{
    public class HomeService : IHomeService
    {
        private static readonly Dictionary<string, string[]> KATEGORIJE_MAP = new()
        {
            ["Muzika"] = new[] { "Koncerti", "Festivali", "Klubovi", "Klasika" },
            ["Sport i rekreacija"] = new[] { "Utakmice", "Turniri", "Trke", "Planinarenje" },
            ["Edukacija i karijera"] = new[] { "Konferencije", "Radionice", "Seminari", "Umrežavanje" },
            ["Umetnost i kultura"] = new[] { "Pozorište", "Izložbe", "Film", "Balet" },
            ["Zabava i noćni život"] = new[] { "Žurke", "Kvizovi", "Karaoke", "Standup" },
        };

        private static readonly string[] GLAVNE_KATEGORIJE = KATEGORIJE_MAP.Keys.ToArray();

        private static readonly Dictionary<string, string> TAG_TO_CAT =
            KATEGORIJE_MAP.SelectMany(kv => kv.Value.Select(t => (t, kv.Key)))
                          .ToDictionary(x => x.t, x => x.Key, StringComparer.OrdinalIgnoreCase);

        public async Task<HomeSectionsDto> BuildSectionsAsync(string? userId, CancellationToken ct = default)
        {
            var interesne = new List<string>();
            var favSet = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            if (!string.IsNullOrWhiteSpace(userId))
            {
                var k = KonekcijaiRadSaBazom.VratiPrekoIdKorisnik(userId);
                if (k != null)
                {
                    if (k.Interesovanja != null)
                    {
                        foreach (var grp in k.Interesovanja)
                        {
                            var tagovi = grp?.Tagovi ?? new List<string>();
                            foreach (var tag in tagovi)
                                if (TAG_TO_CAT.TryGetValue(tag ?? "", out var kat) &&
                                    !interesne.Contains(kat, StringComparer.OrdinalIgnoreCase))
                                    interesne.Add(kat);
                        }
                    }
                    if (k.OmiljeniDogadjaji != null)
                        favSet = new HashSet<string>(k.OmiljeniDogadjaji, StringComparer.OrdinalIgnoreCase);
                }
            }

            var kandidati = interesne
                .Concat(GLAVNE_KATEGORIJE.Where(c => !interesne.Contains(c, StringComparer.OrdinalIgnoreCase)))
                .ToList();

            var sections = new List<HomeSectionDto>(3);

            foreach (var kat in kandidati)
            {
                if (sections.Count >= 3) break;

                var dozvoljeni = new List<string> { kat };
                if (KATEGORIJE_MAP.TryGetValue(kat, out var pods)) dozvoljeni.AddRange(pods);

                var data = await KonekcijaiRadSaBazom.VratiHomePoKategorijiAsync(kat, dozvoljeni, 12);
                if (data.Count == 0) continue;

                foreach (var e in data) e.Omiljen = favSet.Contains(e.Id);

                sections.Add(new HomeSectionDto
                {
                    Title = $"Istraži {kat}",
                    Kategorija = kat,
                    Events = data
                });
            }

            return new HomeSectionsDto { Sections = sections };
        }
    }
}
