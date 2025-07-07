using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using DTO.Usluga;
using DTO.Parcijalna;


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

       private static IMongoCollection<Usluga> kolekcijaUsluga = baza.GetCollection<Usluga>("Resurs");
       public static Korisnik? RegistrujKorisnika(Korisnik korisnik)
       {
            var filterUser = Builders<Korisnik>.Filter.Eq(k => k.Username, korisnik.Username);
            var postojeciUser = kolekcijaKorisnika.Find(filterUser).FirstOrDefault();

            var filterMail = Builders<Korisnik>.Filter.Eq(k => k.Email, korisnik.Email);
            var postojeciMail = kolekcijaKorisnika.Find(filterMail).FirstOrDefault();


            if ((postojeciUser != null) || (postojeciMail != null))
            {
                return null;
            }

            korisnik.Sifra = BCrypt.Net.BCrypt.HashPassword(korisnik.Sifra);

            kolekcijaKorisnika.InsertOne(korisnik);
            return korisnik;
        }

        public static Korisnik? UlogujKorisnika(Korisnik korisnik)
        {
           var filter = Builders<Korisnik>.Filter.And(
            Builders<Korisnik>.Filter.Eq(k => k.Email, korisnik.Email)
            );


            var postojeci = kolekcijaKorisnika.Find(filter).FirstOrDefault();



            if (postojeci == null)
                return null;

            bool isValid = BCrypt.Net.BCrypt.Verify(korisnik.Sifra, postojeci.Sifra);

            return isValid ? postojeci : null;
        }

        public static Korisnik? DajKorisnika(string username)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Username, username);
            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            if (korisnik != null)
                korisnik.Sifra = null;

            return korisnik;
        }

        public static void RegistrujResurs(Usluga usluga)
        {
            kolekcijaUsluga.InsertOne(usluga);
        }

        public static List<ParcijalnaUsluga> VratiParcijalnoResurse()
        {
            var lista = kolekcijaUsluga.Find(FilterDefinition<Usluga>.Empty)
                .Project(u => new ParcijalnaUsluga
                {
                    id = u.id,
                    naziv = u.naziv,
                    lokacija = u.lokacija,
                    nizSesija = u.nizSesija
                })
                .ToList();

            return lista;
        }

        public static Usluga? VratiUslugu(string id)
        {
            var filter = Builders<Usluga>.Filter.Eq(u => u.id, id);
            var usluga = kolekcijaUsluga.Find(filter).FirstOrDefault();

            return usluga;
        }
    }


}