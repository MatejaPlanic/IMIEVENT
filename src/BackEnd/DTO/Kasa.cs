using System.Collections.Generic;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;


namespace DTO.Karta
{

    public class RezervisanaKarta
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }
        public string? idDogadjaja {  get; set; }
        public string? nazivDogadjaja { get; set; }
        public string? lokacijaDogadjaja { get; set; }
        public int? kolicina { get; set; }
        public byte[] slika { get; set; }
        public Karta? karta { get; set; }
    }

    public class Kasa
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? id {  get; set; }
        public string? KorisnikId { get; set; }

        public List<RezervisanaKarta>? nizKarata { get; set; }

    }


}