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
