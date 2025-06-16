using MongoDB.Bson.Serialization.Attributes;
using MongoDB.Bson;
namespace DEMOapk.Models.Entities
{
    public class Kosarkasi
    {
        [BsonId]
        [BsonRepresentation(MongoDB.Bson.BsonType.ObjectId)]
        public string Id { get; set; }
        public string Ime { get; set; }
        public string Prezime { get; set; }
        public string Tim { get; set; }
        public string Pozicija { get; set; }
        public int BrojDresa { get; set; }



    }
}
