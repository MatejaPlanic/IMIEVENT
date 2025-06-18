using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace FootballResults.Models
{
    public class Utakmica
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }
        
        public string Domacin { get; set; }= null!;
        public string Gost { get; set; }= null!;
        public string Rezultat { get; set; } = null!; // npr. "2:1"
    }
}
