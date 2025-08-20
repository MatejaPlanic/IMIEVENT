using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using DTO.Kupljena;


namespace DTO.Korisnik
{

    public class InteresovanjeGrupa
    {
        public string? Kategorija { get; set; }
        public List<string>? Tagovi { get; set; }
    }

    public class Aktivnost
    {
        public string? aktivnost { get; set; }
        public string? Datum {  get; set; }
    }

    public class Aktivnosti
    {
        public string? Tip { get; set; }
        public List<Aktivnost>? nizAktivnosti { get; set; }
    }
    [BsonIgnoreExtraElements]

    public class Korisnik
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }
        [BsonRepresentation(BsonType.ObjectId)]
        public string? IdNovcanik { get; set; }
        public Guid Guid { get; set; } = Guid.NewGuid();
        public bool? Verifikovan { get; set; }
        public string? VerifikacioniToken { get; set; }
        public string? Username { get; set; }
        public string? Sifra { get; set; }
        public string? Email { get; set; }
        public string? Ime { get; set; }
        public string? Prezime { get; set; }
        public string? DatumRodjenja { get; set; }
        public string? Zanimanje { get; set; }
        public string? Omeni { get; set; }
        public List<InteresovanjeGrupa>? Interesovanja { get; set; }
        public int? BrojKreiranihDogadjaja { get; set; }
        public int? BrojZapracenihKorisnika { get; set; }
        public int? BrojKreiranihResursa { get; set; }
        public int? BrojPosecenihDogadjaja { get; set; }
        public List<string>? Pracenja { get; set; }
        public List<string>? Pratioci { get; set; }

        public List<string>? DogadjajiPoseceniId { get; set; }
        public byte[]? Slika { get; set; }
        [Newtonsoft.Json.JsonIgnore]
        public string? SlikaBase64 { get; set; }
        public List<KupljenaKarta>? NizKupljenihKarata { get; set; }
        public List<string>? OmiljeniDogadjaji { get; set; }

        public List<Aktivnosti>? listaAktivnosti { get; set; }
        public int? BrojPratioca { get; set; } = 0;
        public int? BrojPracenih { get; set; } = 0;

        public long BrojOcena { get; set; } = 0;
        public long SumaOcena { get; set; } = 0;
        public double SrednjaOcena { get; set; } = 0.0;
    }

    public class OrganizatorMobilniDto
    {
        public string? Ime { get; set; }
        public string? Zanimanje { get; set; }
        public string? SlikaBase64 { get; set; }
    }


}