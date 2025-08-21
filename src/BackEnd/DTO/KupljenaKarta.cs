using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using BackEnd.DTO;

namespace DTO.Kupljena
{
    using DTO.Usluga;
    public class SkeniranoDogadjajSesija
    {
        public string? datumPocetka { get; set; }
        public string? datumKraja { get; set; }
        public string? vremePocetka { get; set; }
        public string? vremeKraja { get; set; }
        public bool? skenirano { get; set; }
    }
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
        public List<SkeniranoDogadjajSesija>? sesije { get; set; }
        public string? qrCode { get; set; }
        public List<Usluga>? rezervisaneUsluge { get; set; }
    }

}