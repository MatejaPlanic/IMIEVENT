using BackEnd.DTO;
using BackEnd.DTO;
using DTO.Korisnik;
using DTO.Usluga;
using MongoDB.Bson;
using MongoDB.Driver;
using RadSaBazom;
using System.Linq;


namespace BackEnd.Services
{
    public class DogadjajService
    {
        private readonly IMongoCollection<Dogadjaj> _dogadjaji;
        private readonly IMongoCollection<Korisnik> _korisnici;
        private readonly IMongoCollection<Notifikacija> _notifikacije;
        



        public DogadjajService()
        {
            var client = new MongoClient("mongodb://imievent:imievent@softeng.pmf.kg.ac.rs:27017/imievent?authSource=admin");
            var database = client.GetDatabase("Organizacija");
            _dogadjaji = database.GetCollection<Dogadjaj>("Dogadjaj");
            _korisnici = database.GetCollection<Korisnik>("Korisnik");
            _notifikacije = database.GetCollection<Notifikacija>("Notifikacija");

        }

        public async Task KreirajDogadjaj(Dogadjaj dogadjaj)
        {
            

            await _dogadjaji.InsertOneAsync(dogadjaj);

            
            var kreatorId = dogadjaj.KorisnikId;

            
            var kreator = await _korisnici.Find(k => k.Id == kreatorId).FirstOrDefaultAsync();

            if (kreator == null)
                return;

            
            var pratioci = await _korisnici.Find(k => k.Pracenja.Contains(kreatorId)).ToListAsync();

            foreach (var pratilac in pratioci)
            {
                var notifikacija = new Notifikacija
                {
                    Sadrzaj = $"{kreator.Ime} je kreirao novi događaj: {dogadjaj.Naziv}",
                    IdPrimaoca = pratilac.Id,
                    IdKreatora = kreatorId,
                    IdDogadjaja = dogadjaj.Id,
                    Datum = DateTime.UtcNow,
                    Procitano = false
                };

                await _notifikacije.InsertOneAsync(notifikacija);
            }
        }
        public async Task<List<Dogadjaj>> VratiPoInteresovanjimaAsync(string id)
        {
            var korisnik = await _korisnici
            .Find(k => k.Id == id)
            .FirstOrDefaultAsync();

            if (korisnik?.Interesovanja == null || korisnik.Interesovanja.Count == 0)
                return new List<Dogadjaj>();

            var sviTagovi = korisnik.Interesovanja
                .Where(g => g?.Tagovi != null)
                .SelectMany(g => g!.Tagovi!)
                .Where(t => !string.IsNullOrWhiteSpace(t))
                .Select(t => t.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            if (sviTagovi.Count == 0)
                return new List<Dogadjaj>();

            var filter = Builders<Dogadjaj>.Filter.AnyIn(d => d.Kategorija, sviTagovi);

            var dogadjaji = await _dogadjaji.Find(filter).ToListAsync();
            return dogadjaji;
        }



        public async Task<bool> AzurirajDogadjaj(Dogadjaj dogadjaj)
        {
            if (string.IsNullOrEmpty(dogadjaj.Id))
                return false;

            var filter = Builders<Dogadjaj>.Filter.Eq(d => d.Id, dogadjaj.Id);
            
            var rezultat = _dogadjaji.Find(filter).FirstOrDefault();
           
            var rez = false;
            if (rezultat.CenaUsluga != dogadjaj.CenaUsluga)
            {

                var RazlikaCena = rezultat.CenaUsluga - dogadjaj.CenaUsluga;
              
                Console.WriteLine(RazlikaCena);
                if (RazlikaCena > 0)
                {
                    var transakcija = new Transakcija
                    {
                        Id = ObjectId.GenerateNewId().ToString(),
                        Naziv = $"Dodali ste nove Usluge za: {dogadjaj.Naziv})",
                        Iznos = RazlikaCena,
                        Datum = DateTime.Today,
                    };
                    Console.WriteLine("Uslog je u skidanje");

                    var odg = await KonekcijaiRadSaBazom.DodajTransakcijuUNovcanikuAsync(dogadjaj.KorisnikId, transakcija);
                    rez = odg != null;
                }
                else if (RazlikaCena <= 0)
                {
                    Console.WriteLine("Uslog je u dodavanje");
                    var transakcija = new Transakcija
                    {
                        Id = ObjectId.GenerateNewId().ToString(),
                        Naziv = $"Sklonili ste Usluge za: {dogadjaj.Naziv})",
                        Iznos = RazlikaCena,
                        Datum = DateTime.Today,
                    };


                    var odg = await KonekcijaiRadSaBazom.DodajTransakcijuUNovcanikuAsync(dogadjaj.KorisnikId, transakcija);
                    rez = odg != null;
                }
            }
            else rez = true;



            if (rez!=false)
            {
                var update = Builders<Dogadjaj>.Update
                    .Set(d => d.Naziv, dogadjaj.Naziv)
                    .Set(d => d.Sesije, dogadjaj.Sesije)
                    .Set(d => d.Lokacija, dogadjaj.Lokacija)
                    .Set(d => d.Opis, dogadjaj.Opis)
                    .Set(d => d.Usluge, dogadjaj.Usluge)
                    .Set(d => d.Karte, dogadjaj.Karte)
                    .Set(d => d.Slike, dogadjaj.Slike)
                    .Set(d => d.Mapa, dogadjaj.Mapa)
                    .Set(d => d.TvojeUsluge, dogadjaj.TvojeUsluge)
                    .Set(d => d.Kategorija, dogadjaj.Kategorija)
                    .Set(d => d.PodDogadjaji, dogadjaj.PodDogadjaji)
                    .Set(d => d.CenaUsluga, dogadjaj.CenaUsluga);



                var result = await _dogadjaji.UpdateOneAsync(filter, update);

                return result.ModifiedCount >= 0;
            }
            else return false;
        }



        public async Task<(List<DogadjajPreview> Dogadjaji, bool HasNextPage)> VratiDogadjajeFiltrirano(DogadjajFilter filter,string id)
        {
            var builder = Builders<Dogadjaj>.Filter;
            var filters = new List<FilterDefinition<Dogadjaj>>();

            var korisnik = await _korisnici
            .Find(k => k.Id == id)
            .FirstOrDefaultAsync();

            if (!string.IsNullOrEmpty(filter.Naziv))
                filters.Add(builder.Regex(d => d.Naziv, new BsonRegularExpression(filter.Naziv, "i")));

            if (!string.IsNullOrEmpty(filter.Lokacija))
                filters.Add(builder.Eq(d => d.Lokacija, filter.Lokacija));

            if (!string.IsNullOrEmpty(filter.DatumOd) && !string.IsNullOrEmpty(filter.DatumDo))
            {
                var sesijaFilter = Builders<DogadjajSesija>.Filter.And(
                    Builders<DogadjajSesija>.Filter.Gte(s => s.datumPocetka, filter.DatumOd),
                    Builders<DogadjajSesija>.Filter.Lte(s => s.datumPocetka, filter.DatumDo)
                );
                filters.Add(builder.ElemMatch(d => d.Sesije, sesijaFilter));
            }

            if (!string.IsNullOrEmpty(filter.korisnikId))
                filters.Add(builder.Eq(d => d.KorisnikId, filter.korisnikId));

            if (filter.Interesovanja != null && filter.Interesovanja.Any())
            {
                filters.Add(builder.AnyIn(d => d.Kategorija, filter.Interesovanja));
            }

            if (!string.IsNullOrEmpty(filter.cenaDogadjaja))
            {
                if (filter.cenaDogadjaja == "Besplatno")
                    filters.Add(builder.ElemMatch(d => d.Karte, k => k.besplatna == true));
                else if (filter.cenaDogadjaja == "Sa Cenom")
                    filters.Add(builder.ElemMatch(d => d.Karte, k => k.besplatna == false));
            }

            if (filter.stikliranoInteresovanje == true)
            {
                if (korisnik?.Interesovanja == null || !korisnik.Interesovanja.Any())
                    return (new List<DogadjajPreview>(), false);

                var interesTagovi = korisnik.Interesovanja
                    .Where(g => g != null)
                    .SelectMany(g => g.Tagovi ?? Enumerable.Empty<string>())
                    .Where(t => !string.IsNullOrWhiteSpace(t))
                    .Select(t => t.Trim())
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .ToList();

                if (interesTagovi.Count == 0)
                    return (new List<DogadjajPreview>(), false);


                filters.Add(builder.AnyIn(d => d.Kategorija, interesTagovi));
            }

            var combinedFilter = filters.Any() ? builder.And(filters) : builder.Empty;

            
            var sortBuilder = Builders<Dogadjaj>.Sort;
            SortDefinition<Dogadjaj> sortDefinition = null;

            if (!string.IsNullOrEmpty(filter.SortiranjePo))
            {
                switch (filter.SortiranjePo.ToLower())
                {
                    case "datum":
                      
                        sortDefinition = sortBuilder.Ascending(d => d.Sesije.First().datumPocetka);
                        break;
                    case "cena":
                        
                        sortDefinition = sortBuilder.Ascending(d => d.Karte.First().cena);
                        break;
                    default:
                        
                        sortDefinition = sortBuilder.Descending(d => d.Naziv);
                        break;
                }
            }
            else
            {
                
                sortDefinition = sortBuilder.Descending(d => d.Naziv);
            }

            int skip = (filter.Strana - 1) * filter.VelicinaStrane;

            var findOperation = _dogadjaji.Find(combinedFilter);

            if (sortDefinition != null)
            {
                findOperation = findOperation.Sort(sortDefinition);
            }

            var dogadjajiPlusJedan = await findOperation
                .Skip(skip)
                .Limit(filter.VelicinaStrane + 1)
                .ToListAsync();

            var dogadjaji = dogadjajiPlusJedan
                .Select(d => new DogadjajPreview
                {
                    Id = d.Id,
                    Kategorija = d.Kategorija != null && d.Kategorija.Count > 0 ? d.Kategorija[0] : null,
                    Naziv = d.Naziv,
                    Lokacija = d.Lokacija,
                    Slika = d.Slike != null && d.Slike.Count > 0 ? d.Slike[0] : null,
                    Karta = d.Karte != null && d.Karte.Count > 0 ? d.Karte[0] : null,
                    Sesija = d.Sesije?.FirstOrDefault(),
                    IdKorisnika = d.KorisnikId
                })
                .Take(filter.VelicinaStrane)
                .ToList();

            bool hasNextPage = dogadjajiPlusJedan.Count > filter.VelicinaStrane;

            return (dogadjaji, hasNextPage);
        }

        public async Task<bool> ObrisiDogadjajAsync(string dogadjajId, string? userId = null)
        {
            if (string.IsNullOrWhiteSpace(dogadjajId))
                return false;


            var dog = await _dogadjaji
                .Find(d => d.Id == dogadjajId)
                .FirstOrDefaultAsync();

            if (dog == null)
                return false;

            if (!string.IsNullOrEmpty(userId) && dog.KorisnikId != userId)
                return false;

            var delRes = await _dogadjaji.DeleteOneAsync(d => d.Id == dogadjajId);

            await _notifikacije.DeleteManyAsync(n => n.IdDogadjaja == dogadjajId);

            var korisnikFilter = Builders<Korisnik>.Filter.Eq(k => k.Id, dog.KorisnikId);
            await KonekcijaiRadSaBazom.ObrisiDogadjajIzKalendaraAsync(dogadjajId);
            await _korisnici.UpdateOneAsync(
                korisnikFilter,
                Builders<Korisnik>.Update.Inc(k => k.BrojKreiranihDogadjaja, -1)
            );

            await _korisnici.UpdateOneAsync(
                korisnikFilter,
                Builders<Korisnik>.Update.Max(k => k.BrojKreiranihDogadjaja, 0)
            );

            return delRes.DeletedCount > 0;
        }
    }
}

