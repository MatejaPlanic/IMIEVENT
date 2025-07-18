using BackEnd.DTO;
using MongoDB.Bson;
using MongoDB.Driver;
using RadSaBazom;
using System.Linq;

namespace BackEnd.Services
{
    public class DogadjajService
    {
        private readonly IMongoCollection<Dogadjaj> _dogadjaji;

        public DogadjajService()
        {
            var client = new MongoClient("mongodb+srv://arsenijevicmladengimkm:EVfjtL3CGQn9Nxmp@korisnik.73bmzey.mongodb.net/");
            var database = client.GetDatabase("Organizacija");
            _dogadjaji = database.GetCollection<Dogadjaj>("Dogadjaj");
        }

        public async Task KreirajDogadjaj(Dogadjaj dogadjaj)
        {
            await _dogadjaji.InsertOneAsync(dogadjaj);
        }

        public async Task<(List<DogadjajPreview> Dogadjaji, bool HasNextPage)> VratiDogadjajeFiltrirano(DogadjajFilter filter)
        {
            var builder = Builders<Dogadjaj>.Filter;
            var filters = new List<FilterDefinition<Dogadjaj>>();

            if (!string.IsNullOrEmpty(filter.Naziv))
                filters.Add(builder.Regex(d => d.Naziv, new BsonRegularExpression(filter.Naziv, "i")));

            if (!string.IsNullOrEmpty(filter.Lokacija))
                filters.Add(builder.Eq(d => d.Lokacija, filter.Lokacija));

            if (filter.DatumOd.HasValue && filter.DatumDo.HasValue)
            {
                filters.Add(builder.ElemMatch(d => d.Sesije,
                    s => s.datum >= filter.DatumOd.Value && s.datum <= filter.DatumDo.Value));
            }

            if (filter.Interesovanja != null && filter.Interesovanja.Any())
            {
                filters.Add(builder.In(d => d.Kategorija, filter.Interesovanja));
            }

            if (!string.IsNullOrEmpty(filter.cenaDogadjaja))
            {
                if (filter.cenaDogadjaja == "Besplatno")
                    filters.Add(builder.ElemMatch(d => d.Karte, k => k.besplatna == true));
                else if (filter.cenaDogadjaja == "Sa Cenom")
                    filters.Add(builder.ElemMatch(d => d.Karte, k => k.besplatna == false));
            }

            var combinedFilter = filters.Any() ? builder.And(filters) : builder.Empty;

            int skip = (filter.Strana - 1) * filter.VelicinaStrane;

            var dogadjajiPlusJedan = await _dogadjaji.Find(combinedFilter)
                .Skip(skip)
                .Limit(filter.VelicinaStrane + 1)
                .ToListAsync();

            var dogadjaji = dogadjajiPlusJedan
                .Select(d => new DogadjajPreview
                {
                    Id = d.Id,
                    Kategorija = d.Kategorija,
                    Naziv = d.Naziv,
                    Lokacija = d.Lokacija,
                    Slika = d.Slike != null && d.Slike.Count > 0 ? d.Slike[0] : null,
                    Karta = d.Karte != null && d.Karte.Count > 0 ? d.Karte[0] : null,
                    Sesija = d.Sesije?.FirstOrDefault()
                })
                .Take(filter.VelicinaStrane)
                .ToList();

            bool hasNextPage = dogadjajiPlusJedan.Count > filter.VelicinaStrane;

            return (dogadjaji, hasNextPage);
        }




    }
}

