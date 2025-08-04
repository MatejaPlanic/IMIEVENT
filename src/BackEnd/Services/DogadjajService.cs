using BackEnd.DTO;
using DTO.Usluga;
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
            var client = new MongoClient("mongodb://localhost:27017/");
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

            if (!string.IsNullOrEmpty(filter.DatumOd) && !string.IsNullOrEmpty(filter.DatumDo))
            {
                var sesijaFilter = Builders<DogadjajSesija>.Filter.And(
                     Builders<DogadjajSesija>.Filter.Gte(s => s.datum, filter.DatumOd),
                     Builders<DogadjajSesija>.Filter.Lte(s => s.datum, filter.DatumDo)
                 );

                filters.Add(builder.ElemMatch(d => d.Sesije, sesijaFilter));
            }

            if(!string.IsNullOrEmpty(filter.korisnikId))
                filters.Add(builder.Eq(d => d.KorisnikId, filter.korisnikId));

            if (filter.Interesovanja != null && filter.Interesovanja.Any())
            {
                filters.Add(builder.AnyIn(d => d.Kategorija, filter.Interesovanja));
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
                    Kategorija = d.Kategorija != null && d.Kategorija.Count > 0 ? d.Kategorija[0] : null,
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

