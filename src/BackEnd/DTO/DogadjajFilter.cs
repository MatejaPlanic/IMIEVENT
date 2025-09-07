

namespace BackEnd.DTO
{
    public class DogadjajFilter
    {
        public string? Naziv { get; set; }
        public string? Lokacija { get; set; }
        public string? DatumOd { get; set; }
        public string? DatumDo { get; set; }
        public List<string>? Interesovanja { get; set; }
        public string? korisnikId { get; set; }
        public string ? cenaDogadjaja { get;set;}
        public int Strana { get; set; } = 1;        
        public int VelicinaStrane { get; set; } = 12;
        public string? SortiranjePo {  get; set; }
        public bool stikliranoInteresovanje { get; set; }
    }
}
