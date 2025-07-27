using BackEnd.DTO;
using DTO.Usluga;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MongoDB.Driver;
using System;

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
        public List<string>? Kategorije { get; set; }
        public string? kategorija { get; set; }
        public Sesija? Sesija { get; set; }
        public int Strana { get; set; } = 1;
        public int VelicinaStrane { get; set; } = 12;

        public string? korisnikId { get; set; }
    }

}