using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using BackEnd.DTO;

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
        public string? narudzbenica { get; set; }
        public string? username { get; set; }
        public byte[]? SlikaDogadjaja { get; set; }
        public string? nazivDogadjaja { get; set; }
        public List<DogadjajSesija>? sesije { get; set; }
        public string? qrCode { get; set; }
        public bool? daLiJeSkenirana { get; set; } = false;
        public List<DogadjajSesija>? skeniranoSesije { get; set; }
    }

}