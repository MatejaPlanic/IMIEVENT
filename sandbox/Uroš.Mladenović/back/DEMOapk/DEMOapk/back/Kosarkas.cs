using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MongoDB.Driver;
using System;

namespace DEMOapk.back
{
   

    
        public class Kosarkasi
        {

        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        [BsonIgnoreIfDefault] // Ignoriši ako nije postavljen

        public string? Id { get; set; } = ObjectId.GenerateNewId().ToString();
            public string Ime { get; set; }
            public string Prezime { get; set; }
            public string Tim { get; set; }
            public string Pozicija { get; set; }
            public int BrojDresa { get; set; }


            
        }
    public class KosarkasiService
    {
        private readonly IMongoCollection<Kosarkasi> _kosarkasi;

        public KosarkasiService(IConfiguration konfiguracija)
        {
            var klijent = new MongoClient(konfiguracija["MongoDB:ConnectionString"]);
            var baza = klijent.GetDatabase(konfiguracija["MongoDB:DatabaseName"]);
            _kosarkasi = baza.GetCollection<Kosarkasi>("Kosarkasi");
        }

        public List<Kosarkasi> VratiSve() => _kosarkasi.Find(k => true).ToList();

        public Kosarkasi VratiPoId(string id) => _kosarkasi.Find(k => k.Id == id).FirstOrDefault();

        public void Dodaj(Kosarkasi k) => _kosarkasi.InsertOne(k);

        public void Izmeni(string id, Kosarkasi novi) => _kosarkasi.ReplaceOne(k => k.Id == id, novi);

        public void Obrisi(string id) => _kosarkasi.DeleteOne(k => k.Id == id);
    }



}
