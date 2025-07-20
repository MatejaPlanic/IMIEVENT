using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace DTO.Korisnik
{
    public class KorisnikUsluga
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }
        public string? Username { get; set; }
        public string? Email { get; set; }
        public byte[]? Slika { get; set; }
        public string? Omeni {  get; set; }   
        public string? Zanimanje { get; set; }

    }

}