using System;
using MongoDB.Driver;
using MongoDB.Bson;


namespace DemoApp.BackEnd
{
    public class Fudbaler
    {
        public string Id { get; set; }  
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
                Id = doc.Contains("_id") ? doc["_id"].ToString() : "",  
                Ime = doc.Contains("ime") ? doc["ime"].AsString : "",
                Prezime = doc.Contains("prezime") ? doc["prezime"].AsString : "",
                Tim = doc.Contains("tim") ? doc["tim"].AsString : "",
                BrGolova = doc.Contains("br_golova") ? doc["br_golova"].AsInt32 : 0,
                BrAsistencija = doc.Contains("br_asistencija") ? doc["br_asistencija"].AsInt32 : 0,
            }).ToList();

            return lista;  
        }

        public static void DodajFudbalera(int id,string ime,string prezime,string tim, int brGolova, int brAsistencija)
        {
            var baza = _client.GetDatabase("Fudbaleri");

            var kolekcija = baza.GetCollection<BsonDocument>("Fudbaler");

            var Fudbaler = new BsonDocument{ // ovo predstavlja pravljenje novog Fudbalera (BsonDocument zato sto tako se cuvaju vrste u kolekciji)
                {"_id",id },
                {"ime", ime },
                { "prezime", prezime },
                { "tim", tim },
                { "br_golova", brGolova },
                { "br_asistencija", brAsistencija }

            };

            kolekcija.InsertOne(Fudbaler);   // InserOne dodaje samo jednu instancu u kolekciju postoji i InsertMany 

            Console.WriteLine("Fudbaler dodat u bazu");
        }

        public static void ObrisiFudbalera(string kriterijum, int vrednost)
        {
            var baza = _client.GetDatabase("Fudbaleri");

            var kolekcija = baza.GetCollection<BsonDocument>("Fudbaler");

            var kriterijumBrisanja = Builders<BsonDocument>.Filter.Eq(kriterijum, vrednost);  // Builders klasa za pravljenje filtera za rad sa mongodb kao upiti kod sql-a

            kolekcija.DeleteOne(kriterijumBrisanja);  // brisanje samo jedne vrste koja zadovoljava kriterijum ima i DeleteMany

            Console.WriteLine("Fudbaler obrisan iz baze");

        }

        public static void AzurirajFudbalera(string kriterijum, int vrednost,string kriterijumZaAzuriranje,int vrednostZaAzuriranje)
        {
            var baza = _client.GetDatabase("Fudbaleri");

            var kolekcija = baza.GetCollection<BsonDocument>("Fudbaler");

            var kriterijumAzuriranja = Builders<BsonDocument>.Filter.Eq(kriterijum, vrednost);

            var azuriraj = Builders<BsonDocument>.Update.Set(kriterijumZaAzuriranje, vrednostZaAzuriranje);  // update se radi preko Builders klase zadavanjem sta azuriramo i na koju vrednost ga azuriramo

            kolekcija.UpdateOne(kriterijumAzuriranja, azuriraj); // azuriranje samo jedne instance postoji i UpdateMany

            Console.WriteLine("Fudbaler Azuriran");
        }

    }
}
