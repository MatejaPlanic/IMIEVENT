using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BackEnd.DTO
{
    public class Transakcija
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string? Naziv { get; set; }

        public double Iznos { get; set; }

        public DateTime Datum { get; set; }
    }
}
