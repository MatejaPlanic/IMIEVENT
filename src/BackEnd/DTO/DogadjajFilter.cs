namespace BackEnd.DTO
{
    public class DogadjajFilter
    {
        public string? Naziv { get; set; }                  
        public string? Lokacija { get; set; }               
        public DateTime? DatumOd { get; set; }              
        public DateTime? DatumDo { get; set; }              
        public List<string>? Interesovanja { get; set; }
    }
}
