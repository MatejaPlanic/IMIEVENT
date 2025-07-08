using DTO.Usluga;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BackEnd.DTO
{
    public class Dogadjaj
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string? Naziv { get; set; }
        public List<Sesija>? Sesije { get; set; }
        public string? Lokacija { get; set; }
        public string? Opis { get; set; }

        public List<Usluga>? Usluge { get; set; }
        public List<Karta>? Karte { get; set; }

        public byte[][]? Slike { get; set; }
    }
}
