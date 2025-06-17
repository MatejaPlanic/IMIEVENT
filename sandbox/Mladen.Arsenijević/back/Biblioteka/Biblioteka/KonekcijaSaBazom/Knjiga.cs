using MongoDB.Driver;
using MongoDB.Bson;

namespace Biblioteka.KonekcijaSaBazom
{
    public class Knjiga
    {

        public int Id { get; set; }

        public string Naziv {  get; set; }

        public string Autor {  get; set; }

        public int Godina { get; set; }

        public string Kategorija { get; set; }
    }

    public class KonekcijaiRadsaBazom
    {
        static MongoClient _client = new MongoClient("mongodb+srv://Mladen:mladen0307@cluster0.t4guaja.mongodb.net/");
        static IMongoDatabase Baza = _client.GetDatabase("Biblioteka");
        static IMongoCollection<BsonDocument> Knjige = Baza.GetCollection<BsonDocument>("Knjige");
        static public  List<Knjiga> DajSveKnjige()
        {
            var SveKnjige = Knjige.Find(new BsonDocument()).ToList();

            var SveSredjeneKnjige = SveKnjige.Select(dok => new Knjiga
            {
                Id = dok.Contains("_id") ? dok["_id"].AsInt32 : 0,
                Naziv= dok.Contains("Naziv") ? dok["Naziv"].AsString : "Bez Naziva",
                Autor = dok.Contains("Autor") ? dok["Autor"].AsString : "Bez Autora",
                Godina = dok.Contains("Godina") ? dok["Godina"].AsInt32 : 0,
                Kategorija = dok.Contains("Kategorija") ? dok["Kategorija"].AsString : "",
            }).ToList();

            return SveSredjeneKnjige;
        }

        public static void DodajKnjigu(Knjiga knjiga)
        {

            var Knjiga = new BsonDocument
            {
                { "_id",knjiga.Id },
                {"Naziv",knjiga.Naziv },
                {"Autor",knjiga.Autor },
                {"Godina",knjiga.Godina},
                {"Kategorija",knjiga.Kategorija }
            };

            Knjige.InsertOneAsync(Knjiga);
        }

        public static void ObrisiKnjigu(int id)
        {
            var KnjiguKojuBrisemo = Builders<BsonDocument>.Filter.Eq("_id", id);

            Knjige.DeleteOneAsync(KnjiguKojuBrisemo);
        }


        
    }
}
