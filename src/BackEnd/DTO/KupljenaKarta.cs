using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace DTO.Kupljena
{
    public class KupljenaKarta
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? id {  get; set; }
        public string? idDogadjaja { get; set; }
        public string? lokacijaDogadjaja { get; set; }

        public string? nazivKarte {  get; set; }
        public List<string>? vremeOdrzavanja { get; set; }
        public List<string>? datumOdrzavanja { get; set; }
        public string? narudzbenica { get; set; }
        public string? username { get; set; }
        public byte[]? SlikaDogadjaja { get; set; }
        public string? nazivDogadjaja { get; set; }
    }

}