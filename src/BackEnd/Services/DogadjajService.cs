using BackEnd.DTO;
using MongoDB.Bson;
using MongoDB.Driver;
using RadSaBazom;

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

        public async Task<List<Dogadjaj>> VratiDogadjajeFiltrirano(DogadjajFilter filter)
        {
            var builder = Builders<Dogadjaj>.Filter;
            var filters = new List<FilterDefinition<Dogadjaj>>();

            if (!string.IsNullOrEmpty(filter.Naziv))
                filters.Add(builder.Regex("Naziv", new BsonRegularExpression(filter.Naziv, "i")));

            if (!string.IsNullOrEmpty(filter.Lokacija))
                filters.Add(builder.Eq("Lokacija", filter.Lokacija));

            if (filter.DatumOd.HasValue)
                filters.Add(builder.Gte("Sesije.0.Datum", filter.DatumOd.Value));

            if (filter.DatumDo.HasValue)
                filters.Add(builder.Lte("Sesije.0.Datum", filter.DatumDo.Value));

            if (filter.Interesovanja != null && filter.Interesovanja.Any())
                filters.Add(builder.ElemMatch("Usluge", Builders<BsonDocument>.Filter.In("Naziv", filter.Interesovanja)));

            var combinedFilter = filters.Any() ? builder.And(filters) : builder.Empty;

            return await _dogadjaji.Find(combinedFilter).ToListAsync();
        }
    }
}

