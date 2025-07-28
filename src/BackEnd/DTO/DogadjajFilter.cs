

namespace BackEnd.DTO
{
    public class DogadjajFilter
    {
        public string? Naziv { get; set; }
        public string? Lokacija { get; set; }
        public DateTime? DatumOd { get; set; }
        public DateTime? DatumDo { get; set; }
        public List<string>? Interesovanja { get; set; }
        public string? korisnikId { get; set; }
        public string ? cenaDogadjaja { get;set;}
        public int Strana { get; set; } = 1;        
        public int VelicinaStrane { get; set; } = 12;
    }
}
