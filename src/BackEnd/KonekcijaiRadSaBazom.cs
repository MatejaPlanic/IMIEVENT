using System;
using MongoDB.Driver;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using DTO.Usluga;
using DTO.Parcijalna;
using DTO.Korisnik;
using BackEnd.DTO;
using Microsoft.AspNetCore.StaticFiles;
using DTO.Karta;
using DTO.Kupljena;
using System.Net.NetworkInformation;
using Microsoft.AspNetCore.Mvc.RazorPages;
using BackEnd.Kontroleri;
using System.Net;
using System.Collections.Generic;
using System.Linq;
using System.Net.Mail;
using System.Text.RegularExpressions;
using System.Globalization;
namespace RadSaBazom
{
    public class SesijaDto
    {
        public DateTime DatumPocetka { get; set; }
        public TimeSpan VremePocetka { get; set; }
        public DateTime DatumKraja { get; set; }
        public TimeSpan VremeKraja { get; set; }
    }

    public class ValidacijaSesijeResult
    {
        public bool IsValid { get; set; }
        public string Poruka { get; set; }
        public SesijaDto Sesija { get; set; }
    }
    public class KonekcijaiRadSaBazom
    {

        private static MongoClient _client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
        private static IMongoDatabase baza = _client.GetDatabase("Organizacija");
        private static IMongoCollection<Korisnik> kolekcijaKorisnika = baza.GetCollection<Korisnik>("Korisnik");
        private static IMongoCollection<Usluga> kolekcijaUsluga = baza.GetCollection<Usluga>("Resurs");
        private static IMongoCollection<Novcanik> kolekcijaNovcanika = baza.GetCollection<Novcanik>("Novcanik");
        private static IMongoCollection<Kasa> kolekcijaKasa = baza.GetCollection<Kasa>("Kasa");
        private static IMongoCollection<DanDogadjaji> kolekcijaKalendar = baza.GetCollection<DanDogadjaji>("Kalendar");
        public static Korisnik? RegistrujKorisnika(Korisnik? korisnik)
        {
            var filterUser = Builders<Korisnik>.Filter.Eq(k => k.Username, korisnik.Username);
            var postojeciUser = kolekcijaKorisnika.Find(filterUser).FirstOrDefault();

            var filterMail = Builders<Korisnik>.Filter.Eq(k => k.Email, korisnik.Email);
            var postojeciMail = kolekcijaKorisnika.Find(filterMail).FirstOrDefault();


            if ((postojeciUser != null) || (postojeciMail != null))
            {
                return null;
            }

            korisnik.Sifra = BCrypt.Net.BCrypt.HashPassword(korisnik.Sifra);


            korisnik.Verifikovan = false;
            korisnik.VerifikacioniToken = Guid.NewGuid().ToString();
            kolekcijaKorisnika.InsertOne(korisnik);
            var novcanikk = KreirajNovcanik(korisnik.Id);

            return korisnik;
        }

        public static Korisnik? UlogujKorisnika(Korisnik input)
        {
            
            var login = (!string.IsNullOrWhiteSpace(input.Email) ? input.Email : input.Username)?.Trim();
            if (string.IsNullOrWhiteSpace(login) || string.IsNullOrWhiteSpace(input.Sifra))
                return null;

            
            var filter = Builders<Korisnik>.Filter.Or(
                Builders<Korisnik>.Filter.Eq(k => k.Email, login),
                Builders<Korisnik>.Filter.Eq(k => k.Username, login)
            );

            var user = kolekcijaKorisnika.Find(filter).FirstOrDefault();
            if (user == null) return null;

            return BCrypt.Net.BCrypt.Verify(input.Sifra, user.Sifra) ? user : null;
        }
        // UNUTAR klase KonekcijaiRadSaBazom
        public static async Task<List<HomeEventDto>> VratiHomePoKategorijiAsync(
    string kategorija,
    IEnumerable<string> dozvoljeniTagovi,
    int take = 12)
{
    var tagsSet = new HashSet<string>(dozvoljeniTagovi ?? Array.Empty<string>(), StringComparer.OrdinalIgnoreCase);

    // po kategoriji/tagovima
    var filter = Builders<Dogadjaj>.Filter.AnyIn(d => d.Kategorija, tagsSet);

    var kandidati = await kolekcijaDogadjaj
        .Find(filter)
        .Limit(500)
        .ToListAsync();

    var danas = DateTime.Today.AddDays(-1);

    DateTime? ParseDate(string? s)
    {
        if (string.IsNullOrWhiteSpace(s)) return null;
        if (DateTime.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.AssumeLocal, out var dt))
            return dt.Date;
        return null;
    }

    int SafeInt(object? o)
    {
        try { return Convert.ToInt32(o); } catch { return 0; }
    }

    int CenaKarte(object? karta)
    {
        if (karta == null) return 0;
        var t = karta.GetType();

        var pFree = t.GetProperty("besplatna") ?? t.GetProperty("Besplatna");
        if (pFree != null && (pFree.GetValue(karta) as bool? == true)) return 0;

        var pCena = t.GetProperty("cena") ?? t.GetProperty("Cena");
        if (pCena != null) return SafeInt(pCena.GetValue(karta));
        return 0;
    }

    var rezultat = kandidati
        .Select(d =>
        {
            // ✅ ovde je tip ispravno usklađen sa kolekcijom u Dogadjaj:
            var sesijeSrc = d.Sesije ?? new List<DogadjajSesija>();

            var futureSesije = sesijeSrc
                .Select(s => new
                {
                    Poc = ParseDate(s?.datumPocetka),
                    Kra = ParseDate(s?.datumKraja)
                })
                .Where(x => x.Poc.HasValue && x.Poc.Value >= danas)
                .OrderBy(x => x.Poc)
                .ToList();

            if (futureSesije.Count == 0) return null;

            var minCena = 0;
            if (d.Karte != null && d.Karte.Count > 0)
                minCena = d.Karte.Select(k => CenaKarte(k)).DefaultIfEmpty(0).Min();

            var cover = PrvaSlikaKaoDataUrl(d?.Slike?.FirstOrDefault());

            return new HomeEventDto
            {
                Id = d.Id,
                Naziv = d.Naziv ?? "",
                Lokacija = d.Lokacija ?? "",
                CoverUrl = cover,
                MinCena = minCena,
                Sesije = futureSesije
                    .Take(3)
                    .Select(x => new HomeSesijaDto
                    {
                        DatumPocetka = x.Poc!.Value,
                        DatumKraja = x.Kra
                    })
                    .ToList()
            };
        })
        .Where(x => x != null)
        .OrderBy(x => x!.Sesije.First().DatumPocetka)
        .Take(take)
        .ToList()!;

    return rezultat;
}


        public static Korisnik? DajKorisnika(string username)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Username, username);
            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            if (korisnik != null)
                korisnik.Sifra = null;

            return korisnik;
        }
        public static void UvecajBrojKreiranihResursa(string korisnikId)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, korisnikId);
            var update = Builders<Korisnik>.Update.Inc(k => k.BrojKreiranihResursa, 1);
            kolekcijaKorisnika.UpdateOne(filter, update);
        }
        public static void RegistrujResurs(Usluga usluga)
        {
            kolekcijaUsluga.InsertOne(usluga);
            KonekcijaiRadSaBazom.UvecajBrojKreiranihResursa(usluga.KorisnikId);
        }

        /*public static List<ParcijalnaUsluga> VratiParcijalnoResurse()
        {
            var lista = kolekcijaUsluga.Find(FilterDefinition<Usluga>.Empty)
                .Project(u => new ParcijalnaUsluga
                {
                    id = u.id,
                    naziv = u.naziv,
                    lokacija = u.lokacija,
                    nizSesija = u.nizSesija,
                    slike = u.Slike,
                    nizCena = u.nizCena
                })
                .ToList();

            return lista;
        }*/

        public static async Task<(List<ParcijalnaUsluga> Usluge, bool HasNextPage)> VratiUslugePrikaz(ParcijalnaUsluga? usluga)
        {
            var builders = Builders<Usluga>.Filter;
            var filter = new List<FilterDefinition<Usluga>>();

            if (usluga?.lokacija != null)
            {
                filter.Add(builders.Regex(d => d.lokacija, new BsonRegularExpression(usluga.lokacija, "i")));
            }

            if (usluga?.naziv != null)
            {
                filter.Add(builders.Regex(d => d.naziv, new BsonRegularExpression(usluga.naziv, "i")));
            }

            if (!string.IsNullOrEmpty(usluga?.kategorija))
            {
                filter.Add(builders.AnyEq(e => e.Kategorije, usluga.kategorija));
            }

            if (!string.IsNullOrEmpty(usluga?.korisnikId))
            {
                filter.Add(builders.Eq(e => e.KorisnikId, usluga.korisnikId));
            }

            var combinedFilter = filter.Any() ? builders.And(filter) : builders.Empty;

            int skip = (usluga.Strana - 1) * (usluga.VelicinaStrane);
            int limit = (usluga.VelicinaStrane) + 1;

            var uslugePlusJedna = await kolekcijaUsluga
                .Find(combinedFilter)
                .Skip(skip)
                .Limit(limit)
                .ToListAsync();

            var filtrirane = uslugePlusJedna
                .Select(u => new ParcijalnaUsluga
                {
                    id = u.id,
                    naziv = u.naziv,
                    lokacija = u.lokacija,
                    opis = u.opis,
                    Kategorije = u.Kategorije,
                    kategorija = u.kategorija,
                    Sesija = u.nizSesija?.FirstOrDefault()
                })
                .Take(usluga.VelicinaStrane)
                .ToList();

            bool hasNextPage = uslugePlusJedna.Count > (usluga.VelicinaStrane);

            return (filtrirane, hasNextPage);
        }


        public static Usluga? VratiUslugu(string id)
        {
            var filter = Builders<Usluga>.Filter.Eq(u => u.id, id);
            var usluga = kolekcijaUsluga.Find(filter).FirstOrDefault();

            return usluga;
        }


        public static async Task<List<UslugaPrikaz>> VratiUslugePrikaz()
        {
            var sveUsluge = await kolekcijaUsluga.Find(Builders<Usluga>.Filter.Empty).ToListAsync();

            var uslugeZaPrikaz = sveUsluge.Select(u => new UslugaPrikaz
            {
                id = u.id,
                KorisnikId = u.KorisnikId,
                naziv = u.naziv,
                lokacija = u.lokacija,
                opis = u.opis,
                Slike = u.Slike,
                SlikeBase64 = u.Slike?.Select(s => Convert.ToBase64String(s)).ToList(),
                nizCena = u.nizCena,
            }).ToList();

            return uslugeZaPrikaz;
        }


        public static ParcijalniKorisnik? VratiParcijalnogKorisnika(string username)
        {

            var filter = Builders<Korisnik>.Filter.Eq(k => k.Username, username);

            var projection = Builders<Korisnik>.Projection
                .Include(k => k.Id)
                .Include(k => k.Username)
                .Include(k => k.Email)
                .Include(k => k.Slika);

            var rezultat = kolekcijaKorisnika
                .Find(filter)
                .Project<ParcijalniKorisnik>(projection)
                .FirstOrDefault();

            return rezultat;
        }

        public static bool IzmeniKorisnika(string username, Korisnik noviPodaci)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Username, username);
            var postojeci = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            if (postojeci == null)
                return false;

            var updateDefinicije = new List<UpdateDefinition<Korisnik>>();
            var builder = Builders<Korisnik>.Update;

            if (!string.IsNullOrEmpty(noviPodaci.Ime) && noviPodaci.Ime != postojeci.Ime)
                updateDefinicije.Add(builder.Set(k => k.Ime, noviPodaci.Ime));

            if (!string.IsNullOrEmpty(noviPodaci.Prezime) && noviPodaci.Prezime != postojeci.Prezime)
                updateDefinicije.Add(builder.Set(k => k.Prezime, noviPodaci.Prezime));

            if (!string.IsNullOrEmpty(noviPodaci.DatumRodjenja) && noviPodaci.DatumRodjenja != postojeci.DatumRodjenja)
                updateDefinicije.Add(builder.Set(k => k.DatumRodjenja, noviPodaci.DatumRodjenja));

            if (!string.IsNullOrEmpty(noviPodaci.Zanimanje) && noviPodaci.Zanimanje != postojeci.Zanimanje)
                updateDefinicije.Add(builder.Set(k => k.Zanimanje, noviPodaci.Zanimanje));

            if (!string.IsNullOrEmpty(noviPodaci.Omeni) && noviPodaci.Omeni != postojeci.Omeni)
                updateDefinicije.Add(builder.Set(k => k.Omeni, noviPodaci.Omeni));

            if (noviPodaci.Interesovanja != null &&
                (postojeci.Interesovanja == null || !noviPodaci.Interesovanja.SequenceEqual(postojeci.Interesovanja)))
                updateDefinicije.Add(builder.Set(k => k.Interesovanja, noviPodaci.Interesovanja));

            if (noviPodaci.Slika != null &&
                (postojeci.Slika == null || !noviPodaci.Slika.SequenceEqual(postojeci.Slika)))
                updateDefinicije.Add(builder.Set(k => k.Slika, noviPodaci.Slika));


            if (noviPodaci.BrojKreiranihDogadjaja.HasValue &&
                noviPodaci.BrojKreiranihDogadjaja != postojeci.BrojKreiranihDogadjaja)
                updateDefinicije.Add(builder.Set(k => k.BrojKreiranihDogadjaja, noviPodaci.BrojKreiranihDogadjaja));

            if (noviPodaci.BrojZapracenihKorisnika.HasValue &&
                noviPodaci.BrojZapracenihKorisnika != postojeci.BrojZapracenihKorisnika)
                updateDefinicije.Add(builder.Set(k => k.BrojZapracenihKorisnika, noviPodaci.BrojZapracenihKorisnika));

            if (noviPodaci.BrojKreiranihResursa.HasValue &&
                noviPodaci.BrojKreiranihResursa != postojeci.BrojKreiranihResursa)
                updateDefinicije.Add(builder.Set(k => k.BrojKreiranihResursa, noviPodaci.BrojKreiranihResursa));

            if (noviPodaci.BrojPosecenihDogadjaja.HasValue &&
                noviPodaci.BrojPosecenihDogadjaja != postojeci.BrojPosecenihDogadjaja)
                updateDefinicije.Add(builder.Set(k => k.BrojPosecenihDogadjaja, noviPodaci.BrojPosecenihDogadjaja));

            if (noviPodaci.Pracenja != null &&
                (postojeci.Pracenja == null || !noviPodaci.Pracenja.SequenceEqual(postojeci.Pracenja)))
                updateDefinicije.Add(builder.Set(k => k.Pracenja, noviPodaci.Pracenja));
            if (noviPodaci.Pratioci != null &&
                (postojeci.Pratioci == null || !noviPodaci.Pratioci.SequenceEqual(postojeci.Pratioci)))
                updateDefinicije.Add(builder.Set(k => k.Pratioci, noviPodaci.Pratioci));

            if (noviPodaci.DogadjajiPoseceniId != null &&
                (postojeci.DogadjajiPoseceniId == null || !noviPodaci.DogadjajiPoseceniId.SequenceEqual(postojeci.DogadjajiPoseceniId)))
                updateDefinicije.Add(builder.Set(k => k.DogadjajiPoseceniId, noviPodaci.DogadjajiPoseceniId));

            if (noviPodaci.OmiljeniDogadjaji != null &&
               (postojeci.OmiljeniDogadjaji == null || !noviPodaci.OmiljeniDogadjaji.SequenceEqual(postojeci.OmiljeniDogadjaji)))
            {
                updateDefinicije.Add(builder.Set(k => k.OmiljeniDogadjaji, noviPodaci.OmiljeniDogadjaji));
            }
            if (!updateDefinicije.Any())
                return true;

            var combinedUpdate = builder.Combine(updateDefinicije);

            var rezultat = kolekcijaKorisnika.UpdateOne(filter, combinedUpdate);

            return rezultat.ModifiedCount > 0;
        }
        public static void UvecajBrojKreiranihDogadjaja(string korisnikId)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, korisnikId);
            var update = Builders<Korisnik>.Update.Inc(k => k.BrojKreiranihDogadjaja, 1);

            kolekcijaKorisnika.UpdateOne(filter, update);
        }
        private static IMongoCollection<Dogadjaj> kolekcijaDogadjaj = baza.GetCollection<Dogadjaj>("Dogadjaj");
        public static void SacuvajDogadjaj(BackEnd.DTO.Dogadjaj dogadjaj)
        {
            
            if (dogadjaj.Usluge != null)
            {
                foreach (var usluga in dogadjaj.Usluge)
                {

                    usluga.IdZaDogadjaj = ObjectId.GenerateNewId().ToString();
                    
                }
            }
            if (dogadjaj.Karte != null)
            {
                foreach (var karta in dogadjaj.Karte)
                {
                    if (karta.besplatna != true)
                        karta.id = ObjectId.GenerateNewId().ToString();

                }
            }
            var transakcija = new Transakcija
            {
                Id = ObjectId.GenerateNewId().ToString(),
                Naziv = $"Kupovina Usluga za Dogadjaj: {dogadjaj.Naziv})",
                Iznos = -dogadjaj.CenaUsluga,
                Datum = DateTime.Today,
            };
            if(dogadjaj.CenaUsluga>0)
            KonekcijaiRadSaBazom.DodajTransakcijuUNovcanikuAsync(dogadjaj.KorisnikId, transakcija);
            kolekcijaDogadjaj.InsertOne(dogadjaj);
            KonekcijaiRadSaBazom.UvecajBrojKreiranihDogadjaja(dogadjaj.KorisnikId);
        }



        public static List<InteresovanjeGrupa> vratiInteresovanja(string username)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Username, username);

            var projection = Builders<Korisnik>.Projection.Include(k => k.Interesovanja);

            var korisnik = kolekcijaKorisnika
                .Find(filter)
                .Project<Korisnik>(projection)
                .FirstOrDefault();

            return korisnik?.Interesovanja;
        }

        public static Dogadjaj? VratiDogadjajSaId(string id)
        {
            var filter = Builders<Dogadjaj>.Filter.Eq(d => d.Id, id);

            return (kolekcijaDogadjaj.Find(filter).FirstOrDefault());
        }


        public static Novcanik KreirajNovcanik(string IdKorisnika)
        {
            var novcanik = new Novcanik
            {
                IdKorisnika = IdKorisnika,
                Stanje = 0,
                Transakcije = new List<Transakcija>()
            };

            kolekcijaNovcanika.InsertOne(novcanik);
            return novcanik;
        }

        public static async Task<Novcanik> DodajTransakcijuUNovcanikuAsync(string korisnikId, Transakcija transakcija)
        {

            var filter = Builders<Novcanik>.Filter.Eq(n => n.IdKorisnika, korisnikId);

            var novcanik = await kolekcijaNovcanika.Find(filter).FirstOrDefaultAsync();

            if (novcanik == null)
            {
                
                return null; // Nema dovoljno novca
            }
            transakcija.Id = ObjectId.GenerateNewId().ToString();

            if (transakcija.Iznos < 0 && Math.Abs(transakcija.Iznos) > novcanik.Stanje)
            {
                
                return null; // Nema dovoljno novca
            }
            
            // Prvo izračunaj novo stanje
            double novoStanje = novcanik.Stanje + transakcija.Iznos;
            
            // Ažuriraj stanje i dodaj transakciju u jednom update-u
            var update = Builders<Novcanik>.Update
                .Set(n => n.Stanje, novoStanje)
                .Push(n => n.Transakcije, transakcija);

            kolekcijaNovcanika.UpdateOne(filter, update);

            // Vrati ažuriran novčanik
            return await kolekcijaNovcanika.Find(filter).FirstOrDefaultAsync();
        }

        public static async Task<List<Transakcija>> PosaljiSveTransakcijeAsync(string IdKorisnika)
        {
            var filter = Builders<Novcanik>.Filter.Eq(n => n.IdKorisnika, IdKorisnika);

            var projection = Builders<Novcanik>.Projection
                .Include(n => n.Transakcije)
                .Exclude(n => n.Id);

            var rezultat = await kolekcijaNovcanika
                .Find(filter)
                .Project<Novcanik>(projection)
                .FirstOrDefaultAsync();

            List<Transakcija> listaTransakcija = rezultat?.Transakcije ?? new List<Transakcija>();
            return listaTransakcija;
        }

        public static ParcijalniKorisnik? VratiIdKorisnik(string IdKorisnika)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, IdKorisnika);

            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            if (korisnik == null)
                return null;

            return new ParcijalniKorisnik
            {
                Id = korisnik.Id,
                Username = korisnik.Username,
                Email = korisnik.Email,
                Slika = korisnik.Slika
            };

        }

        public static Korisnik? VratiPrekoIdKorisnik(string IdKorisnika)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, IdKorisnika);

            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            if (korisnik == null)
                return null;

            return korisnik;
        }

        public static KorisnikUsluga? VratiKorisnikUslugu(string IdKorisnika)
        {

            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, IdKorisnika);

            var projection = Builders<Korisnik>.Projection
                .Include(k => k.Id)
                .Include(k => k.Username)
                .Include(k => k.Email)
                .Include(k => k.Slika).Include(k => k.Omeni).Include(k => k.Zanimanje);



            var rezultat = kolekcijaKorisnika
                .Find(filter)
                .Project<KorisnikUsluga>(projection)
                .FirstOrDefault();
            
            return rezultat;
        }

        public static void NapraviIliDodajuKasu(string IdKorisnika, RezervisanaKarta karta)
        {
            var filter = Builders<Kasa>.Filter.Eq(k => k.KorisnikId, IdKorisnika);

            var kasa = kolekcijaKasa.Find(filter).FirstOrDefault();

            karta.Id = ObjectId.GenerateNewId().ToString();

            if (kasa == null)
            {
                var novaKasa = new Kasa
                {
                    KorisnikId = IdKorisnika,
                    nizKarata = new List<RezervisanaKarta> { karta }
                };

                kolekcijaKasa.InsertOne(novaKasa);
            }

            else
            {
                if (kasa.nizKarata == null)
                {
                    kasa.nizKarata = new List<RezervisanaKarta>();
                }

                var postojecaKarta = kasa.nizKarata.FirstOrDefault(rk =>
                    rk.nazivDogadjaja == karta.nazivDogadjaja &&
                    rk.karta?.naziv == karta.karta?.naziv
                );

                if (postojecaKarta != null)
                {

                    postojecaKarta.kolicina += karta.kolicina;
                }
                else
                {

                    kasa.nizKarata.Add(karta);
                }


                var update = Builders<Kasa>.Update.Set(k => k.nizKarata, kasa.nizKarata);
                kolekcijaKasa.UpdateOne(filter, update);
            }


        }

        public static void IzbaciIzKase(int kolicina, string IdKarte, string IdKorisnika)
        {
            var filter = Builders<Kasa>.Filter.Eq(k => k.KorisnikId, IdKorisnika);
            var kasa = kolekcijaKasa.Find(filter).FirstOrDefault();

            if (kasa == null || kasa.nizKarata == null)
                return;


            var karta = kasa.nizKarata.FirstOrDefault(k => k.Id == IdKarte);

            if (karta == null)
                return;

            if (kolicina == 0)
            {

                kasa.nizKarata.RemoveAll(k => k.Id == IdKarte);
            }
            else
            {

                karta.kolicina = kolicina;
            }


            var update = Builders<Kasa>.Update.Set(k => k.nizKarata, kasa.nizKarata);
            kolekcijaKasa.UpdateOne(filter, update);

        }

        public static async Task<string> KupiIzKase(string korisnikId, int ukupnoPara, string user, KupljenaKarta karta, int kolicina, int? dostupno)
        {
            var filterKorisnik = Builders<Korisnik>.Filter.Eq(k => k.Id, korisnikId);
            var korisnik = await kolekcijaKorisnika.Find(filterKorisnik).FirstOrDefaultAsync();

            var filterNovcanik = Builders<Novcanik>.Filter.Eq(n => n.IdKorisnika, korisnikId);
            var novcanik = await kolekcijaNovcanika.Find(filterNovcanik).FirstOrDefaultAsync();

            if (korisnik == null || novcanik == null)
            {
                return "Greška: Korisnik ili novčanik nisu pronađeni.";
            }

            if (novcanik.Stanje < ukupnoPara)
            {
                return "Greška: Nemate dovoljno sredstava za kupovinu.";
            }

            // Provera dostupnosti samo ako je broj karata ograničen (ako 'dostupno' ima vrednost)
            if (dostupno != -1 && dostupno.Value < kolicina)
            {
                return "Greška: Nema dovoljno dostupnih karata.";
            }
            if(kolicina>4)
            {
                return "Greška: Ne možete kupiti više od 4 karte.";
            }

            if (korisnik.NizKupljenihKarata == null)
            {
                var updateNullCheck = Builders<Korisnik>.Update.Set(k => k.NizKupljenihKarata, new List<KupljenaKarta>());
                await kolekcijaKorisnika.UpdateOneAsync(filterKorisnik, updateNullCheck);
            }

            var filterDogadjaj = Builders<Dogadjaj>.Filter.Eq(d => d.Id, karta.idDogadjaja);
            var dogadjaj = await kolekcijaDogadjaj.Find(filterDogadjaj).FirstOrDefaultAsync();

            if(korisnikId == dogadjaj.KorisnikId)
            {
                return "Greška: Ne možete kupiti kartu događaja koji ste vi kreirali";
            }
            if (dogadjaj == null)
            {
                return "Greška: Događaj nije pronađen.";
            }

            foreach (var item in dogadjaj.Karte)
            {
                if (item.naziv == karta.nazivKarte)
                {
                    // Smanji broj dostupnih karata samo ako je ograničen
                    if (item.dostupneKarte.HasValue)
                    {
                        item.dostupneKarte -= kolicina;
                    }
                    break;
                }
            }
            var updateDogadjaj = Builders<Dogadjaj>.Update.Set(d => d.Karte, dogadjaj.Karte);
            await kolekcijaDogadjaj.UpdateOneAsync(filterDogadjaj, updateDogadjaj);

            var kupljeneKarte = new List<KupljenaKarta>();
            for (int i = 0; i < kolicina; i++)
            {
                var novaKartaId = ObjectId.GenerateNewId().ToString();
                
                var novaKarta = new KupljenaKarta
                {
                    id = novaKartaId,
                    idDogadjaja = karta?.idDogadjaja,
                    lokacijaDogadjaja = karta?.lokacijaDogadjaja,
                    nazivKarte = karta?.nazivKarte,
                    narudzbenica = ObjectId.GenerateNewId().ToString(),
                    username = user,
                    SlikaDogadjaja = karta?.SlikaDogadjaja,
                    nazivDogadjaja = karta?.nazivDogadjaja,
                    sesije = karta?.sesije?.Select(s => new SkeniranoDogadjajSesija
                    {
                        datumPocetka = s?.datumPocetka,
                        datumKraja = s?.datumKraja,
                        vremePocetka = s?.vremePocetka,
                        vremeKraja = s?.vremeKraja,
                        skenirano = false
                    }).ToList(),
                    qrCode = GenerisanjeQrKoda.GenerateQrCode(
                        $"http://softeng.pmf.kg.ac.rs:11032/api/karte/validate/{novaKartaId}"
                    ),
                    rezervisaneUsluge = karta?.rezervisaneUsluge
                };

                kupljeneKarte.Add(novaKarta);
            }

            var updateKorisnik = Builders<Korisnik>.Update.PushEach(k => k.NizKupljenihKarata, kupljeneKarte);
            await kolekcijaKorisnika.UpdateOneAsync(filterKorisnik, updateKorisnik);

            var transakcija = new Transakcija
            {
                Id = ObjectId.GenerateNewId().ToString(),
                Naziv = $"Kupovina karata: {karta.nazivKarte} ({dogadjaj.Naziv})",
                Iznos = -ukupnoPara,
                Datum = DateTime.Today,
            };
            await DodajTransakcijuUNovcanikuAsync(korisnikId, transakcija);

            return $"Uspešno ste kupili {kolicina} karata za događaj {dogadjaj.Naziv}.";
        }


        public static List<RezervisanaKarta>? VratiKarteIzKase(string id)
        {
            var filter = Builders<Kasa>.Filter.Eq(k => k.KorisnikId, id);
            var kasa = kolekcijaKasa.Find(filter).FirstOrDefault();

            return kasa?.nizKarata;
        }

        public static List<KupljenaKarta>? VratiKarteKupljene(string id)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, id);
            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            return korisnik.NizKupljenihKarata;
        }
        public static Korisnik DajKorisnikaPoId(string id)
        {
            var filter = Builders<Korisnik>.Filter.Eq(x => x.Id, id);
            return kolekcijaKorisnika.Find(filter).FirstOrDefault();
        }

        public static void UpisiDogadjajePoDatumu()
        {

            var sviDogadjaji = kolekcijaDogadjaj.Find(_ => true).ToList();

            var rezultat = new Dictionary<string, List<DogadjajPreview>>();

            var danas = DateTime.Today;

            foreach (var dogadjaj in sviDogadjaji)
            {
                if (dogadjaj.Sesije == null)
                    continue;

                foreach (var sesija in dogadjaj.Sesije)
                {
                    if (DateTime.TryParse(sesija.datumPocetka, out DateTime datumPocetka))
                    {

                        if (datumPocetka < danas)
                        {
                            continue;
                        }
                    }
                    string datumKey = sesija.datumPocetka;

                    var preview = new DogadjajPreview
                    {
                        Id = dogadjaj.Id,
                        Kategorija = (dogadjaj.Kategorija != null && dogadjaj.Kategorija.Count > 0) ? dogadjaj.Kategorija[0] : "",
                        KorisnikId = dogadjaj.KorisnikId,
                        Naziv = dogadjaj.Naziv,
                        Sesija = sesija,
                        Lokacija = dogadjaj.Lokacija,
                        Karta = dogadjaj.Karte?.FirstOrDefault(),
                        Slika = dogadjaj.Slike?.FirstOrDefault()
                    };

                    if (!rezultat.ContainsKey(datumKey))
                        rezultat[datumKey] = new List<DogadjajPreview>();

                    rezultat[datumKey].Add(preview);
                }
            }

            kolekcijaKalendar.DeleteMany(_ => true);


            var dani = rezultat.Select(g => new DanDogadjaji
            {
                Datum = g.Key,
                Dogadjaji = g.Value
            }).ToList();

            if (dani.Any())
                kolekcijaKalendar.InsertMany(dani);
        }

        public static List<DanDogadjaji> VratiDogadjajePoMesecu(int godina, int mesec, bool isPratimChecked, string? korisnikId)
        {
            var start = new DateTime(godina, mesec, 1);
            var end = start.AddMonths(1);

            var filterBuilder = Builders<DanDogadjaji>.Filter;
            var filter = filterBuilder.Gte(d => d.Datum, start.ToString("yyyy-MM-dd")) &
                         filterBuilder.Lt(d => d.Datum, end.ToString("yyyy-MM-dd"));

            var dogadjaji = kolekcijaKalendar.Find(filter).ToList();

            if (isPratimChecked && !string.IsNullOrEmpty(korisnikId))
            {
                var korisnik = kolekcijaKorisnika.Find(k => k.Id == korisnikId).FirstOrDefault();

                if (korisnik != null && korisnik.Pracenja != null && korisnik.Pracenja.Any())
                {
                    var pracenjaIds = korisnik.Pracenja;
                    var filtriraniDogadjajiPoDani = new List<DanDogadjaji>();

                    foreach (var danDogadjaja in dogadjaji)
                    {
                        var filtriraniDogadjaji = danDogadjaja.Dogadjaji
                            .Where(d => pracenjaIds.Contains(d.KorisnikId)).ToList();

                        if (filtriraniDogadjaji.Any())
                        {
                            var noviDanDogadjaja = new DanDogadjaji
                            {
                                Datum = danDogadjaja.Datum,
                                Dogadjaji = filtriraniDogadjaji
                            };
                            filtriraniDogadjajiPoDani.Add(noviDanDogadjaja);
                        }
                    }
                    return filtriraniDogadjajiPoDani;
                }
                else
                {
                    return new List<DanDogadjaji>();
                }
            }

            return dogadjaji;
        }

        public static bool DodajDogadjajDatumi(Dogadjaj dogadjaj)
        {
            if (dogadjaj.Sesije == null || dogadjaj.Sesije.Count == 0)
                return false;

            foreach (var sesija in dogadjaj.Sesije)
            {

                if (string.IsNullOrEmpty(sesija.datumPocetka))
                    continue;

                string datumKey = sesija.datumPocetka;

                var preview = new DogadjajPreview
                {
                    Id = dogadjaj?.Id,
                    Kategorija = dogadjaj?.Kategorija?[0],
                    KorisnikId = dogadjaj.KorisnikId,
                    Naziv = dogadjaj?.Naziv,
                    Sesija = sesija,
                    Lokacija = dogadjaj?.Lokacija,
                    Karta = dogadjaj?.Karte?.FirstOrDefault(),
                    Slika = dogadjaj?.Slike?.FirstOrDefault()
                };

                var danPostoji = kolekcijaKalendar.Find(x => x.Datum == datumKey).FirstOrDefault();

                if (danPostoji != null)
                {
                    danPostoji?.Dogadjaji.Add(preview);
                    var filter = Builders<DanDogadjaji>.Filter.Eq(x => x.Datum, datumKey);
                    var update = Builders<DanDogadjaji>.Update.Set(x => x.Dogadjaji, danPostoji?.Dogadjaji);
                    kolekcijaKalendar.UpdateOne(filter, update);
                }
                else
                {
                    var noviDan = new DanDogadjaji
                    {
                        Datum = datumKey,
                        Dogadjaji = new List<DogadjajPreview> { preview }
                    };

                    kolekcijaKalendar.InsertOne(noviDan);
                }
            }

            return true;

        }

        public static async Task ObrisiDogadjajIzKalendaraAsync(string dogadjajId)
        {
            // skini dogadjaj iz svih dana gde se pojavljuje
            var filter = Builders<DanDogadjaji>.Filter.ElemMatch(
                d => d.Dogadjaji, p => p.Id == dogadjajId
            );

            var pull = Builders<DanDogadjaji>.Update.PullFilter(
                d => d.Dogadjaji, p => p.Id == dogadjajId
            );

            await kolekcijaKalendar.UpdateManyAsync(filter, pull);

            // ukloni prazne dane
            await kolekcijaKalendar.DeleteManyAsync(d => d.Dogadjaji.Count == 0);
        }

        public static void DodajAktivnost(string aktivnost, string tip, string datum, string idKorisnika)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, idKorisnika);
            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            if (korisnik == null)
                return;

            if (korisnik.listaAktivnosti == null)
                korisnik.listaAktivnosti = new List<Aktivnosti>();

            var novaAktivnost = new Aktivnost
            {
                aktivnost = aktivnost,
                Datum = datum
            };


            var postojecaAktivnost = korisnik.listaAktivnosti
                .FirstOrDefault(a => a.Tip == tip);

            if (postojecaAktivnost != null)
            {
                if (postojecaAktivnost.nizAktivnosti == null)
                    postojecaAktivnost.nizAktivnosti = new List<Aktivnost>();

                postojecaAktivnost.nizAktivnosti.Add(novaAktivnost);
            }
            else
            {
                korisnik.listaAktivnosti.Add(new Aktivnosti
                {
                    Tip = tip,
                    nizAktivnosti = new List<Aktivnost> { novaAktivnost }
                });
            }

            kolekcijaKorisnika.ReplaceOne(filter, korisnik);

        }

        public static List<(string Tip, string Aktivnost, string Datum)> VratiPoslednjuAktivnostPoTipu(string idKorisnika)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, idKorisnika);
            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            var rezultat = new List<(string Tip, string Aktivnost, string Datum)>();

            if (korisnik?.listaAktivnosti != null)
            {
                foreach (var aktivnostGrupa in korisnik.listaAktivnosti)
                {
                    if (aktivnostGrupa?.nizAktivnosti != null && aktivnostGrupa.nizAktivnosti.Count > 0)
                    {
                        var poslednja = aktivnostGrupa.nizAktivnosti[^1];
                        if (!string.IsNullOrEmpty(poslednja.aktivnost))
                        {
                            rezultat.Add((aktivnostGrupa.Tip ?? "", poslednja.aktivnost, poslednja.Datum ?? ""));
                        }
                    }
                }
            }

            return rezultat;
        }

        public static List<DogadjajPreview> VratiKupljeneDog(string id)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, id);
            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            var kupljene = korisnik?.NizKupljenihKarata;

            if (kupljene == null || !kupljene.Any())
                return new List<DogadjajPreview>();




            var jedinstveniDogadjajiId = kupljene
                .Where(k => !string.IsNullOrEmpty(k.idDogadjaja))
                .Select(k => k.idDogadjaja)
                .Distinct()
                .ToList();




            var filter2 = Builders<Dogadjaj>.Filter.In(d => d.Id, jedinstveniDogadjajiId);
            var dogadjaji = kolekcijaDogadjaj.Find(filter2).ToList();

            var result = dogadjaji.Select(d => new DogadjajPreview
            {
                Id = d.Id,
                KorisnikId = d.KorisnikId,
                Kategorija = d.Kategorija?.FirstOrDefault(),
                Naziv = d.Naziv,
                Sesija = d.Sesije?.FirstOrDefault(),
                Lokacija = d.Lokacija,
                Karta = d.Karte?.FirstOrDefault(),
                Slika = d.Slike?.FirstOrDefault()
            }).ToList();

            return result;
        }

        public class PaginiraneAktivnosti
        {
            public List<Aktivnost> Aktivnosti { get; set; } = new();
            public bool HasNextPage { get; set; }
        }

        public static PaginiraneAktivnosti? VratiAktivnosti(string id, int page, int pageSize = 20)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, id);
            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            if (korisnik == null || korisnik.listaAktivnosti == null)
                return new PaginiraneAktivnosti();

            var sveAktivnosti = korisnik.listaAktivnosti
                .SelectMany(grupa => grupa.nizAktivnosti)
                .OrderByDescending(a => a.Datum)
            .ToList();

            var skip = (page - 1) * pageSize;
            var uzmiJedanVise = sveAktivnosti
                .Skip(skip)
                .Take(pageSize + 1)
                .ToList();

            var hasNext = uzmiJedanVise.Count > pageSize;

            var paginirane = uzmiJedanVise
                .Take(pageSize)
                .Select(a => new Aktivnost
                {
                    aktivnost = a.aktivnost,
                    Datum = a.Datum
                })
                .ToList();

            return new PaginiraneAktivnosti
            {
                Aktivnosti = paginirane,
                HasNextPage = hasNext
            };

        }

        public static void DodajPratioca(string id)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, id);
            var update = Builders<Korisnik>.Update.Inc(k => k.BrojPratioca, 1);

            kolekcijaKorisnika.UpdateOne(filter, update);
        }
        public static void DodajPracenje(string id)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, id);
            var update = Builders<Korisnik>.Update.Inc(k => k.BrojPracenih, 1);

            var Result = kolekcijaKorisnika.UpdateOne(filter, update);
        }

        public static void OduzmiPracenje(string id)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, id);
            var update = Builders<Korisnik>.Update.Inc(k => k.BrojPracenih, -1);

            var Result = kolekcijaKorisnika.UpdateOne(filter, update);
        }

        public static void OduzmiPratioca(string id)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, id);
            var update = Builders<Korisnik>.Update.Inc(k => k.BrojPratioca, -1);

            var Result = kolekcijaKorisnika.UpdateOne(filter, update);
        }

        public static List<DogadjajPreview> OmiljeniDogadjaji(string username)
        {
            var korisnik = DajKorisnika(username);
            if (korisnik == null)
                return null;
            var omiljeniIdjevi = korisnik.OmiljeniDogadjaji ?? new List<string>();
            if (!omiljeniIdjevi.Any())
                return new List<DogadjajPreview>();

            var filter = Builders<Dogadjaj>.Filter.In(d => d.Id, omiljeniIdjevi);
            var omiljeniDogadjaji = kolekcijaDogadjaj.Find(filter).ToList();

            var previewLista = omiljeniDogadjaji.Select(d => new DogadjajPreview
            {
                Id = d.Id,
                Naziv = d.Naziv,
                KorisnikId = d.KorisnikId,
                Lokacija = d.Lokacija,
                Sesija = d.Sesije?.FirstOrDefault(),
                Kategorija = d.Kategorija?.FirstOrDefault() ?? d.Kategorija?.FirstOrDefault(),
                Karta = d.Karte?.FirstOrDefault(),
                Slika = d.Slike?.FirstOrDefault()
            }).ToList();

            return previewLista;
        }
        public static ValidacijaSesijeResult ValidirajISrediSesiju(SesijaDto sesija)
        {

            DateTime start = sesija.DatumPocetka.Date + sesija.VremePocetka;
            DateTime end = sesija.DatumKraja.Date + sesija.VremeKraja;


            if (start < DateTime.Now)
            {
                return new ValidacijaSesijeResult
                {
                    IsValid = false,
                    Poruka = "Početak sesije ne može biti u prošlosti."
                };
            }

            if (end < start)
            {
                end = end.AddDays(1);
            }


            if ((end - start).TotalHours < 1)
            {
                return new ValidacijaSesijeResult
                {
                    IsValid = false,
                    Poruka = "Sesija mora trajati najmanje 1 sat."
                };
            }


            return new ValidacijaSesijeResult
            {
                IsValid = true,
                Poruka = "Sesija validna.",
                Sesija = new SesijaDto
                {
                    DatumPocetka = start.Date,
                    VremePocetka = start.TimeOfDay,
                    DatumKraja = end.Date,
                    VremeKraja = end.TimeOfDay
                }
            };

        }

        public static bool UpdateDostupnostFunkcija(PomocnaKlasa klasa)
        {
            var filter = Builders<Dogadjaj>.Filter.Eq(d => d.Id, klasa.id);
            var dogadjaj = kolekcijaDogadjaj.Find(filter).FirstOrDefault();

            if (dogadjaj == null) return false;

            foreach (var karta in dogadjaj.Karte)
            {
                if (karta.naziv == klasa.nazivKarte)
                {
                    if (karta.dostupneKarte.HasValue)
                    {
                        karta.dostupneKarte -= klasa.kolicina;
                    }

                }
            }

            var update = Builders<Dogadjaj>.Update.Set(d => d.Karte, dogadjaj.Karte);
            kolekcijaDogadjaj.UpdateOne(filter, update);

            return true;
        }

        public class MojeKarteVracanje
        {
            public string Id { get; set; }
            public string? nazivRezervisane { get; set; }
            public string? opisRezervisane { get; set; }
            public string? slika { get; set; } = "";
            public string? nazivNaplacena { get; set; }
            public int cenaNaplacena { get; set; }
            public string? nacinNaplacivanja { get; set; }

        }
        private static string PrvaSlikaKaoDataUrl(object? slikeObj, string mimeFallback = "image/png")
        {
            if (slikeObj == null) return "";

            // Ako je već string
            if (slikeObj is string s)
            {
                // već je data URL
                if (s.StartsWith("data:", StringComparison.OrdinalIgnoreCase)) return s;

                // izgleda kao čisti base64 → zamotaj u data URL
                if (LooksLikeBase64(s)) return $"data:{mimeFallback};base64,{s}";

                // možda je URL do slike
                return s;
            }

            // Ako je byte[] (klasičan blob)
            if (slikeObj is byte[] bytes && bytes.Length > 0)
                return $"data:{mimeFallback};base64,{Convert.ToBase64String(bytes)}";

            // Ako je BsonBinaryData (Mongo blob)
            if (slikeObj is BsonBinaryData bb && bb.Bytes is { Length: > 0 })
                return $"data:{mimeFallback};base64,{Convert.ToBase64String(bb.Bytes)}";

            // Ako je kolekcija (List<byte[]>, List<object>, BsonArray…)
            if (slikeObj is System.Collections.IEnumerable en && slikeObj is not string)
            {
                foreach (var first in en) // prvi element
                    return PrvaSlikaKaoDataUrl(first, mimeFallback);
            }

            return "";
        }

        private static bool LooksLikeBase64(string s)
        {
            s = s.Trim();
            if (s.Length == 0 || s.Length % 4 != 0) return false;
            return Regex.IsMatch(s, @"^[A-Za-z0-9+/]+={0,2}$");
        }

        public static List<MojeKarteVracanje> VratiRezervisaneKarte(string idKorisnika,string idKarte)
        {
            var filter = Builders<Korisnik>.Filter.Eq(k => k.Id, idKorisnika);
            var korisnik = kolekcijaKorisnika.Find(filter).FirstOrDefault();

            var lista = new List<MojeKarteVracanje>();

            if (korisnik == null || korisnik.NizKupljenihKarata == null) return null;

            var karta = korisnik.NizKupljenihKarata.FirstOrDefault(k => (k?.id?.ToString() ?? "") == idKarte);

            if (karta == null || karta.rezervisaneUsluge == null)
                return lista;

            foreach (var rezervisana in karta.rezervisaneUsluge)
            {
                if (rezervisana == null) continue;

                var dto = new MojeKarteVracanje
                {
                    Id = rezervisana.id,
                    nazivRezervisane = rezervisana.naziv,
                    opisRezervisane = rezervisana.opis,
                    slika = PrvaSlikaKaoDataUrl(rezervisana?.Slike?[0])
                };

                 var prviPaket = rezervisana?.izabraniPaket?.FirstOrDefault();

                if (prviPaket != null)
                {
                    dto.nazivNaplacena = prviPaket.nazivUsluge;
                    dto.nacinNaplacivanja = prviPaket.nacinNaplacivanja;

                    try
                    {
                       
                        dto.cenaNaplacena = Convert.ToInt32(
                            prviPaket.cenaUsluge is IConvertible c
                                ? Convert.ChangeType(c, typeof(decimal))
                                : 0
                        );
                    }
                    catch
                    {
                        try { dto.cenaNaplacena = Convert.ToInt32(prviPaket.cenaUsluge); } catch { dto.cenaNaplacena = 0; }
                    }
                }


                lista.Add(dto);
            }
            return lista;

        }


        public static bool ImaLiDovoljnoNovca(string id, int ukupnoPara)
        {
            var filterNovcanik = Builders<Novcanik>.Filter.Eq(n => n.IdKorisnika, id);
            var novcanik = kolekcijaNovcanika.Find(filterNovcanik).FirstOrDefault();
            if (novcanik == null)
            {
                return false; // Nema dovoljno novca
            }
            if (novcanik.Stanje < ukupnoPara)
            {
                return false; // Nema dovoljno novca
            }
            return true;

        }

    }
}