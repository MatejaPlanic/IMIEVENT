using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Biblioteka.KonekcijaSaBazom
{
    public class Knjiga
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string? Naziv { get; set; }
        public string? Autor { get; set; }
        public int Godina { get; set; }
        public string? Kategorija { get; set; }
    }

    public static class KonekcijaiRadsaBazom
    {
        static readonly MongoClient? _client = new MongoClient("mongodb://localhost:27017/");
        static readonly IMongoDatabase _baza = _client.GetDatabase("Biblioteka");
        static readonly IMongoCollection<BsonDocument> _knjige = _baza.GetCollection<BsonDocument>("Knjige");

        public static List<Knjiga> DajSveKnjige()
        {
            var dokumenti = _knjige.Find(new BsonDocument()).ToList();

            return dokumenti.Select(doc => new Knjiga
            {
                Id = doc["_id"].ToString(),
                Naziv = doc.Contains("Naziv") ? doc["Naziv"].AsString : "Bez naziva",
                Autor = doc.Contains("Autor") ? doc["Autor"].AsString : "Bez autora",
                Godina = doc.Contains("Godina") ? doc["Godina"].AsInt32 : 0,
                Kategorija = doc.Contains("Kategorija") ? doc["Kategorija"].AsString : ""
            }).ToList();
        }

        public static async Task DodajKnjigu(Knjiga knjiga)
        {
            if (knjiga == null) throw new ArgumentNullException(nameof(knjiga));

            var dokument = new BsonDocument
            {
                { "Naziv", knjiga.Naziv },
                { "Autor", knjiga.Autor },
                { "Godina", knjiga.Godina },
                { "Kategorija", knjiga.Kategorija }
            };

            await _knjige.InsertOneAsync(dokument);
        }

        public static async Task IzbrisiKnjigu(Knjiga knjiga)
        {

            var filter = new BsonDocument("_id", ObjectId.Parse(knjiga.Id));
            Console.WriteLine(filter.ToJson());
            await _knjige.DeleteOneAsync(filter);
        }

        public static async Task AzurirajKnjigu(Knjiga knjiga)
        {
            if (knjiga == null || string.IsNullOrEmpty(knjiga.Id))
                throw new ArgumentNullException(nameof(knjiga));

            var filter = new BsonDocument("_id", ObjectId.Parse(knjiga.Id));
            var update = Builders<BsonDocument>.Update
                .Set("Naziv", knjiga.Naziv)
                .Set("Autor", knjiga.Autor)
                .Set("Godina", knjiga.Godina)
                .Set("Kategorija", knjiga.Kategorija);

            await _knjige.UpdateOneAsync(filter, update);
        }

    }

}
