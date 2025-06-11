
# Specifikacije aplikacije

Cilj ovog projekta je razvoj softverskog sistema koji omogućava jednostavno i efikasno upravljanje događajima putem web i mobilne aplikacije. Sistem će služiti organizatorima, dobavljačima i učesnicima događaja, nudeći funkcionalnosti za upravljanje resursima, terminima i lokacijama.

- **Organizatori** kreiraju događaje, dodaju i dodeljuju resurse.  
- **Dobavljači** mogu da registruju svoje resurse, definišu dostupnost, kapacitet i druge karakteristike, kao i da ih ponude organizatorima.  
- **Učesnici** koriste sistem putem mobilne aplikacije za pregled detalja o događajima, pristup vremenskom rasporedu i lokacijama, kao i za primanje obaveštenja i notifikacija.

## Osnovne funkcionalnosti

- **Web aplikacija** za organizatore i dobavljače  
- **Mobilna aplikacija** za učesnike

### Upravljanje događajima

Organizatori mogu da:
- Kreiraju događaje
- Unesu detalje: naziv, opis, datum i vreme održavanja, lokacija, tip događaja
- Uređuju i brišu postojeće događaje

### Upravljanje korisnicima

- Registracija putem web interfejsa ili mobilne aplikacije
- Svaki korisnik ima ulogu: organizator, dobavljač ili učesnik
- Dodeljivanje događaja učesnicima
- Povezivanje dobavljača sa događajima

### Upravljanje resursima

Resursi mogu biti:
- Prostor (npr. sala, konferencijska soba)
- Oprema (projektor, ozvučenje)
- Hrana i piće
- Ljudski resursi, transport i drugo

Atributi resursa:
- Tip, količina, kapacitet (za prostor)
- Povezani dobavljač

Organizator dodeljuje resurse događajima.

### Uparivanje korisnika sa resursima

- Ručno dodeljivanje
- Automatizovano dodeljivanje pomoću algoritma (kriterijumi: dobavljač, dostupnost, geografska blizina)

### Prikaz na kalendaru

- Događaji i resursi sa vremenskim oznakama
- Mogućnost filtriranja i sortiranja

### Geografski prikaz (OpenStreetMap)

- Prikaz lokacija događaja i resursa
- Markeri i prikaz ruta

## Poželjne funkcionalnosti

- Responzivni dizajn za mobilne uređaje
- Tabelarni prikaz sa sortiranjem i filtriranjem
- Recenzije događaja i njihov prikaz
- Kupovina karata (koncerti, festivali)
- Notifikacije o novim događajima

## Opcione funkcionalnosti

- Prilikom prvog prijavljivanja: izbor tipova događaja od interesa (festivali, utakmice, javna okupljanja…)
- Prikaz predloženih događaja na osnovu izbora
- Komunikacija među korisnicima aplikacije
