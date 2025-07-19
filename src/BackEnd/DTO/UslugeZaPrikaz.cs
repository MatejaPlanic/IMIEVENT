using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;


namespace DTO.Usluga
{
    public class UslugaPrikaz
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? id { get; set; }
        public string? KorisnikId { get; set; }
        public string? naziv { get; set; }
        public string? lokacija { get; set; }
        public string? opis { get; set; }
        public List<byte[]>? Slike { get; set; }
        [BsonIgnore]
        public List<string>? SlikeBase64 { get; set; }

        public Cena[]? nizCena { get; set; }

    }

}
