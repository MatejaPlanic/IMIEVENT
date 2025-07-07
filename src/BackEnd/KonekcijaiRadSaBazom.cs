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
    public class Usluga
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string? NazivUsluge { get; set; }
        public string? Sesija { get; set; }
        public DateTime? DatumPocetka { get; set; }
        public TimeSpan? VremePocetka { get; set; }
        public TimeSpan? VremeZavrsetka { get; set; }
        public string? Lokacija { get; set; }
        public string? OpisDogadjaja { get; set; }
        public decimal? CenaUsluge { get; set; }
        public string? NacinNaplacivanja { get; set; }


    }

    public class Profil
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        [BsonRepresentation(BsonType.ObjectId)]
        public string? KorisnikId { get; set; }  

        public string? Ime { get; set; }
        public string? Prezime { get; set; }
        public DateTime? DatumRodjenja { get; set; }
        public string? Zanimanje { get; set; }
        public string? Omeni { get; set; }
        public List<string>? Interesovanja { get; set; }

        public int? BrojKreiranihDogadjaja { get; set; }
        public int? BrojZapracenihKorisnika { get; set; }
        public int? BrojKreiranihResursa { get; set; }
        public int? BrojPosecenihDogadjaja { get; set; }

        public List<string>? PrijateljiId { get; set; }
        public List<string>? DogadjajiPoseceniId { get; set; }
        public byte[]? Slika { get; set; }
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