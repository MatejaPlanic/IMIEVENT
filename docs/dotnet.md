                                                        .NET - instalacija i podešavanje

- potrebne stvari
    1. .NET SDK (izaberite verziju koja vama odgovara)  -  https://dotnet.microsoft.com/en-us/download/dotnet

        na linuksu u terminalu ukucajte sudo apt install ime-paketa  --- na primer ako želite verziju 9.0 dotneta zamenite sa dotnet-sdk-9.0

- početak sa radom u .NET-u
    Kreiranje  ASP.NET Core Web API aplikacije se preko cmd-a (terminala) vrši na sledeći način:

        dotnet new webapi -n MojaAplikacija  --- umesto MojaAplikacija stavite željeno ime projekta

    Samo pokretanje aplikacije se vrši ovako:

        cd MojaAplikacija  --- nastavljamo iz prethodnoh koraka uđite ovom komandom u folder vašeg projekta
        dotnet run

    Nakon ovoga vaša aplikacija će se pokrenuti i početi da osluškuje zahteve.

    Kada napravite vaš projekat dobićete fajl pod nazivom Program.cs i u njemu će već postojati neki kod, ali za naše potrebe treba izbrisati sve iz tog fajla.

    Prva stvar koju treba da uradimo je da implementiramo CORS(Cross-Origin Resource Sharing) u našem fajlu Program.cs, ovo nam omogućava da naš bekend dozvoli zahteve našeg frontenda.

    CORS izgleda ovako:

    var builder = WebApplication.CreateBuilder(args);

    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowFrontend", policy =>
        {
            policy.WithOrigins("http://localhost:5173") ---- ovde u zagradi stavite adresu sa kojih će frontend da šalje zahteve
                .AllowAnyHeader()
                .AllowAnyMethod();
        });
    });

    builder.Services.AddControllers();

    var app = builder.Build();

    app.UseCors("AllowFrontend");

    app.MapControllers();

    app.Run();

    Sada da vidimo kako možemo uraditi CRUD operacije koristeći C# i MongoDB, pretpostavljamo da već imate uspostavljenu konekciju sa bazom kao i izvučenu željenu kolekciju(tabelu):

    Read operacija:

        var elementi = kolekcija.Find(new BsonDocument()).ToList();  ---- kolekcija zamenite imenom promenljive koja čuva kolekciju iz mongoDB ovo će izvući sve elemente u tabeli i sačuvati u promenljivu elementi

        nakon toga običnom foreach petljom možete proći kroz elemente i na primer ispisati ih:

        foreach(BsonDocument doc in documents)
        {
            Console.WriteLine(doc.ToString());
        } 

    Create operacija:

        Kreiranje jedne vrste u kolekciji se vrši na sledeći način:

        var noviKorisnik = new BsonDocument   ---- prvo kreirate u promenljivoj kako će da vam izgleda ta vrsta
        {
            { "ime", "Mateja" },
            { "godine", 25 },
            { "email", "mateja@example.com" },
            { "datumRegistracije", DateTime.UtcNow }
        };

        kolekcija.InsertOne(noviKorisnik); ---- ova komanda dodaje jednu novu vrstu u kolekciju, postoji i InsertMany

    Delete operacija:

        var filerBrisanja = Builders<BsonDocument>.Filter.Eq("id", 5);  ---- prvo treba da kreiramo po kom kriterijumu će da se briše iz kolekcije u ovom primeru obrisaće se instanca koja ima id = 5

        kolekcija.DeleteOne(filerBrisanja); ---- ovom komandom brišete jednu vrstu, a ako hoćete više postoji i DeleteMany

    Update operacija:

        var filter = Builders<BsonDocument>.Filter.Eq("id", 5) ---- prvo zadajemo koju vrstu želimo da ažuriramo na primer vrstu sa id = 5

        var update = Builders<BsonDocument>.Update.Set("ime", "Pera"); ----- stavimo šta želimo da ažuriramo na primer ime na Pera

        kolekcija.UpdateOne(filter, update); ----- pozovemo funkciju UpdateOne i prosledimo filter i update, postoji i UpdateMany


    Da bi sama fulstek aplikacija funkcionisala to jest da bi frontend mogao da komunicira sa backendom, moramo znati kako se prave api kontroleri. 
    Api kontroleri su kontroleri koji služe da prime neki od HTTP zahteva(GET, POST, PUT, DELETE...), da ga obrade i da ga vrate u JSON formatu.

    Sada da vidimo kako se prave API kontroleri:

        Prvo morate da koristite sledeću biblioteku using Microsoft.AspNetCore.Mvc;

        Iznad klase koja želite da bude api kontroler stavite [ApiController], a odmah ispod toga stavite rutu(adresu kojoj će frontend slati zahteve) [Route("api/ruta")] --- vi stavite koju želite adresu, naravno u frontendu pre ove adrese trebate staviti i na kojoj adresi bekend sluša saobraćaj, to će vam pisati kada pokrenete dotnet projekat.

        Iznad funkcije u klasi stavite od zavisnosti šta će da vam radi ta funkcija neku od sledećih osobina: 
        
        [HttpGet] --- vraćanje podataka iz baze

        [HttpPost] --- za menjanja u bazi

        Postoje i druge ali ove dve su nama bitne.

        Svaka funkcija treba da vam vrati tip IActionResult koji naznačava da se u funkciji vraća HTTP status kao i podaci, na primer:

        return Ok(podaci);

      



