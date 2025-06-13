using System;
using MongoDB.Driver;
using MongoDB.Bson;


namespace DemoApp.BackEnd
{
    public class KonekcijaiRadsaBazom
    {
        static MongoClient _client = new MongoClient("mongodb://localhost:27017/");  // pravimo konekciju sa mongodb bazom


       public static List<BsonDocument> DajMiSveFudbalere()
       {
           var baza = _client.GetDatabase("Fudbaleri");   // uzimamo bazu podataka sa nazivom Fudbaleri

           var kolekcija = baza.GetCollection<BsonDocument>("Fudbaler");  // uzimamo kolekciju (ovo bi bilo slicno kao tabela u SQL-u) pod nazivom Fudbaler

           var sviFudbaleri = kolekcija.Find(new BsonDocument()).ToList();  // uzimamo sva polja koja sadrzi data kolekcija i kastujemo ih u listu

           return sviFudbaleri;  // vracamo listu svih fudbalera
        }

        public static void DodajFudbalera(string ime,string prezime,string tim, int brGolova, int brAsistencija)
        {
            var baza = _client.GetDatabase("Fudbaleri");

            var kolekcija = baza.GetCollection<BsonDocument>("Fudbaler");

            var Fudbaler = new BsonDocument{
                {"ime", ime },
                { "prezime", prezime },
                { "tim", tim },
                { "br_golova", brGolova },
                { "br_asistencija", brAsistencija }

            };

            kolekcija.InsertOne(Fudbaler);

            Console.WriteLine("Fudbaler dodat u bazu");
        }

    }
}
