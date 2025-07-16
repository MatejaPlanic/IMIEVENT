using DTO.Usluga;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BackEnd.DTO
{
    public class Novcanik
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; }
        [BsonRepresentation(BsonType.ObjectId)]
        public string IdKorisnika { get; set; }

        public double Stanje { get; set; } = 0;

        public List<Transakcija>? Transakcije { get; set; } = [];

    }
}
