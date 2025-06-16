using System;
using MongoDB.Driver;
using MongoDB.Bson;


namespace DemoApp.BackEnd
{
    public class Fudbaler
    {
        public int Id { get; set; }  
        public string Ime { get; set; }
        public string Prezime { get; set; }
        public string Tim { get; set; }
        public int BrGolova { get; set; }
        public int BrAsistencija { get; set; }
    }


    public class KonekcijaiRadsaBazom
    {
        static MongoClient _client = new MongoClient("mongodb://localhost:27017/");  // pravimo konekciju sa mongodb bazom


       public static List<Fudbaler> DajMiSveFudbalere()
       {
           var baza = _client.GetDatabase("Fudbaleri");   // uzimamo bazu podataka sa nazivom Fudbaleri

           var kolekcija = baza.GetCollection<BsonDocument>("Fudbaler");  // uzimamo kolekciju (ovo bi bilo slicno kao tabela u SQL-u) pod nazivom Fudbaler

           var sviFudbaleri = kolekcija.Find(new BsonDocument()).ToList();  // uzimamo sva polja koja sadrzi data kolekcija i kastujemo ih u listu

            var lista = sviFudbaleri.Select(doc => new Fudbaler
            {
                Id = doc.Contains("_id") ? doc["_id"].AsInt32 : 0,  
                Ime = doc.Contains("ime") ? doc["ime"].AsString : "",
                Prezime = doc.Contains("prezime") ? doc["prezime"].AsString : "",
                Tim = doc.Contains("tim") ? doc["tim"].AsString : "",
                BrGolova = doc.Contains("br_golova") ? doc["br_golova"].AsInt32 : 0,
                BrAsistencija = doc.Contains("br_asistencija") ? doc["br_asistencija"].AsInt32 : 0,
            }).ToList();

            return lista;  
        }

        public static void DodajFudbalera(Fudbaler fudbaler)
        {
            var baza = _client.GetDatabase("Fudbaleri");

            var kolekcija = baza.GetCollection<BsonDocument>("Fudbaler");

            var Fudbaler = new BsonDocument{ // ovo predstavlja pravljenje novog Fudbalera (BsonDocument zato sto tako se cuvaju vrste u kolekciji)
                {"_id",fudbaler.Id },
                {"ime", fudbaler.Ime },
                { "prezime", fudbaler.Prezime },
                { "tim", fudbaler.Tim },
                { "br_golova", fudbaler.BrGolova },
                { "br_asistencija", fudbaler.BrAsistencija }

            };

            kolekcija.InsertOne(Fudbaler);   // InserOne dodaje samo jednu instancu u kolekciju postoji i InsertMany 

            Console.WriteLine("Fudbaler dodat u bazu");
        }

        public static void ObrisiFudbalera(int vrednost)
        {
            var baza = _client.GetDatabase("Fudbaleri");

            var kolekcija = baza.GetCollection<BsonDocument>("Fudbaler");

            var kriterijumBrisanja = Builders<BsonDocument>.Filter.Eq("_id", vrednost);  // Builders klasa za pravljenje filtera za rad sa mongodb kao upiti kod sql-a

            kolekcija.DeleteOne(kriterijumBrisanja);  // brisanje samo jedne vrste koja zadovoljava kriterijum ima i DeleteMany

            Console.WriteLine("Fudbaler obrisan iz baze");

        }

        public static void AzurirajFudbalera(Fudbaler fudbaler)
        {
            var baza = _client.GetDatabase("Fudbaleri");
            var kolekcija = baza.GetCollection<BsonDocument>("Fudbaler");

            var filter = Builders<BsonDocument>.Filter.Eq("_id", fudbaler.Id);

            var updateDefinicija = new List<UpdateDefinition<BsonDocument>>();

            if (!string.IsNullOrWhiteSpace(fudbaler.Ime))
                updateDefinicija.Add(Builders<BsonDocument>.Update.Set("ime", fudbaler.Ime));

            if (!string.IsNullOrWhiteSpace(fudbaler.Prezime))
                updateDefinicija.Add(Builders<BsonDocument>.Update.Set("prezime", fudbaler.Prezime));

            if (!string.IsNullOrWhiteSpace(fudbaler.Tim))
                updateDefinicija.Add(Builders<BsonDocument>.Update.Set("tim", fudbaler.Tim));

            if (fudbaler.BrGolova != 0)
                updateDefinicija.Add(Builders<BsonDocument>.Update.Set("br_golova", fudbaler.BrGolova));

            if (fudbaler.BrAsistencija != 0)
                updateDefinicija.Add(Builders<BsonDocument>.Update.Set("br_asistencija", fudbaler.BrAsistencija));

            if (updateDefinicija.Count > 0)
            {
                var update = Builders<BsonDocument>.Update.Combine(updateDefinicija);
                kolekcija.UpdateOne(filter, update);
                Console.WriteLine("Fudbaler ažuriran.");
            }
            else
            {
                Console.WriteLine("Nema podataka za ažuriranje.");
            }
        }

    }
}
