using System;
using System.Collections.Generic;

namespace BackEnd.DTO
{
    public sealed class HomeSectionsDto
    {
        public List<HomeSectionDto> Sections { get; set; } = new();
    }

    public sealed class HomeSectionDto
    {
        public string Title { get; set; } = "";
        public string Kategorija { get; set; } = "";
        public List<HomeEventDto> Events { get; set; } = new();
    }

    public sealed class HomeEventDto
    {
        public string Id { get; set; } = "";
        public string Naziv { get; set; } = "";
        public string Lokacija { get; set; } = "";
        public string? CoverUrl { get; set; }
        public int MinCena { get; set; }   // 0 = Besplatno
        public List<HomeSesijaDto> Sesije { get; set; } = new();
        public bool Omiljen { get; set; }
    }

    public sealed class HomeSesijaDto
    {
        public DateTime DatumPocetka { get; set; }
        public DateTime? DatumKraja { get; set; }
    }
}
