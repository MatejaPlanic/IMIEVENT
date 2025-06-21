using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace RadSaBazom
{
    public class Korisnik
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string ?Id {  get; set; }
        public string ?Username { get; set; }
        public string ?Sifra { get; set; }
        public string ?Email { get; set; }

    }

    public class KonekcijaiRadSaBazom
    {

       private static MongoClient _client = new MongoClient("mongodb://localhost:27017/");
       private static IMongoDatabase baza = _client.GetDatabase("Korisnik");
       private static IMongoCollection<Korisnik> kolekcijaKorisnika = baza.GetCollection<Korisnik>("Korisnici");

       public static bool RegistrujKorisnika(Korisnik korisnik)
       {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Username, korisnik.Username);
            var postojeci = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            if(postojeci != null)
            {
                return false;
            }

            kolekcijaKorisnika.InsertOne(korisnik);
            return true;
        }

        public static bool UlogujKorisnika(Korisnik korisnik)
        {
           var filter = Builders<Korisnik>.Filter.And(
            Builders<Korisnik>.Filter.Eq(k => k.Email, korisnik.Email),
            Builders<Korisnik>.Filter.Eq(k => k.Sifra, korisnik.Sifra)
);
            var postojeci = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            if(postojeci == null)
            {
                return false;
            }

            return true;
        }
    }


}