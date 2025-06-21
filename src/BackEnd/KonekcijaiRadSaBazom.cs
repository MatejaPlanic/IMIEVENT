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

       private static MongoClient _client = new MongoClient("mongodb+srv://arsenijevicmladengimkm:EVfjtL3CGQn9Nxmp@korisnik.73bmzey.mongodb.net/");
       private static IMongoDatabase baza = _client.GetDatabase("Organizacija");
       private static IMongoCollection<Korisnik> kolekcijaKorisnika = baza.GetCollection<Korisnik>("Korisnik");

       public static bool RegistrujKorisnika(Korisnik korisnik)
       {
            var filterUser = Builders<Korisnik>.Filter.Eq(k => k.Username, korisnik.Username);
            var postojeciUser = kolekcijaKorisnika.Find(filterUser).FirstOrDefault();

            var filterMail = Builders<Korisnik>.Filter.Eq(k => k.Email, korisnik.Email);
            var postojeciMail = kolekcijaKorisnika.Find(filterMail).FirstOrDefault();


            if ((postojeciUser != null) || (postojeciMail != null))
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