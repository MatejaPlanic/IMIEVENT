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
        public Sesija[]? nizSesija { get; set; }
        public string? lokacija { get; set; }
        public Cena[]? nizCena { get; set; }
        public List<byte[]>? slike { get; set; }

    }

}