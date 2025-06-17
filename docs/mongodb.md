                                                        MongoDB - instalacija i podešavanje

- potrebne stvari

    Jedina potrebna stvar je sam MongoDB koji na windowsu možete preuzeti sa sledećeg linka https://www.mongodb.com/try/download/community.

    na linuksu možete na isti način da instalirate a možete i putem terminala koristeći sledeće komande:

    curl -fsSL https://pgp.mongodb.com/server-6.0.asc | \
    sudo gpg -o /usr/share/keyrings/mongodb-server-6.0.gpg \    ---- 6.0 je samo primer verzije vi stavite koji želite
    --dearmor

    echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-6.0.gpg ] \
    https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | \
    sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

    sudo apt install -y mongodb-org


- početak sa radom u mongoDB

    Kada instalirate mongoDB dobićete i MongoDB Compass koji je u suštini grafički interfejs za lakse pravljenje i upravljanje samim bazama.
    Kada uđete u Compass imaćete opciju da kreirate konekciju, izaberite ime koje želite za vašu konekciju, a što se tiče konekcionog stringa (URI) on je po difoltu mongodb://localhost:27017 njega kasnije koristite za samo povezivanje sa bazom.

    Nakon kreiranja konekcije, povežite se sa njom, videćete da postoje 3 difoltne baze podataka (admin,config i local) njih ne dirajte.
    Kreiranje nove baze se vrši pritiskom na plus znak pored vaše konekcije, tu birate ime vaše baze podataka kao i ime kolekcije(tabele u sql-u) u njoj.

    Najlakši način za dodavanje samih elemenata u kolekcije se vrši putem JSON fajlova, kreirajte JSON fajl gde će svaka sve vrste koje želite u kolekciji staviti između [].

    Primer JSON fajla sa jednom vrstom:

    [
        {
            "_id": 10,
            "ime": "Veljko",
            "prezime": "Birmančević",
            "tim": "Sparta Prag",
            "br_golova": 6,
            "br_asistencija": 6
        }
    ]

    Pre : stoji samo ime kolone a nakon vrednost za tu kolonu.

    Primer konektovanja sa bazom u C# (Ako radite u Visual Studiu morate skinuti paket MongoDB.Driver i to tako što odete na Tools->Nuget Package Manager->Manage Nuget Packages for Solution i tu pronađite gore pomenuti):

        MongoClient _client = new MongoClient("mongodb://localhost:27017/");  // pravimo konekciju sa mongodb bazom i koristimo konekcioni string koji smo stavili za našu konekciju u mongoDB

        var baza = _client.GetDatabase("Baza");   // uzimamo bazu podataka sa nazivom Baza

        var kolekcija = baza.GetCollection<BsonDocument>("Kolekcija");  // uzimamo kolekciju (ovo bi bilo slicno kao tabela u SQL-u) pod nazivom Kolekcija

    BsonDocument je ekvivalent JSON-u ali u binarnom formatu.







