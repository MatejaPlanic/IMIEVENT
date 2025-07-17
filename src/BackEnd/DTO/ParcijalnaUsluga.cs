using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using DTO.Usluga;

namespace DTO.Parcijalna
{


    public class ParcijalnaUsluga
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? id { get; set; }
        public string? naziv { get; set; }
        public string? lokacija { get; set; }
        public string? opis { get; set; }   
        public List<byte[]>? slike { get; set; }
        public List<string>? Kategorije { get; set; }
    }

}