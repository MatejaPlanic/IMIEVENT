namespace BackEnd.DTO
{
    public class KorisnikPreviewDTO
    {
        public string Id { get; set; } = default!;
        public string? Username { get; set; }
        public string? Ime { get; set; }
        public string? Prezime { get; set; }
        public string? SlikaBase64 { get; set; } 
    }
}
