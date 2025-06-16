                                                        React Native - instalacija i podešavanje

- potrebne stvari

  1. Node.js --- https://nodejs.org/en/download

     na linuksu u terminalu ukucati sledeću komandu sudo apt install nodejs npm

  2. Java SE Development Kit (JDK) --- možete koristiti menadžer paketa Chocolatey za najlakšu instalaciju sa komandom:
     choco install -y microsoft-openjdk17

     na linuksu u terminalu ukucati sledeću komandu sudo apt install openjdk-17-jdk --- možete koju želite verziju ovde je samo pokazan primer sa 17

- početak sa radom u react native-u:

    Skinite neko od dostupnih okruženja za razvoj android (Android studio --- https://developer.android.com/studio) ili ios aplikacija (u suštini nije moguće napraviti aplikaciju za ios bez MacOS ali postoje neki zaobilazni putevi o kojim će biti reči u nastavku).

    Za razvoj ios aplikacija bilo bi poželjno da skinete EXPO CLI pomoću sledećih komande:
    npm install -g expo-cli

    a za samo pokretanje sledeće komande:
    expo init MojApp --- umesto MojApp napišite ime vaše aplikacije
    cd MojApp
    expo start MojApp

    Za kasnije testiranje aplikacije na telefonu za ios je potrebno skinuti aplikaciju Expo Go i skenirati qr kod vaše aplikacije.
    Za testiranje aplikacije na androidu biće vam potreban USB kabl koji treba povezati sa računarom, nakon toga na telefonu omogućiti opciju USB debugging, nakon navedenih koraka možete pokrenuti aplikaciju na telefonu.

    Princip pravljenja komponente je skoro pa isti kao i u React-u jedina razlika ce biti u tome sto react native ne koristi html i css vec koristimo posebne react native tagove:

    import { Text } from 'react-native';

    function Dugme() {

    return (
        <Text style={styles.tekst}>Hello, world</Text>  // ovo styles.tekst je slicno kao id u css tu nazovemo nakon tacke kako cemo posle  dole da referenciramo ovaj tag
    );

    }

    const styles = StyleSheet.create({  // primer postavljanja fonta na 20 i boje u crnu
            tekst: {
                fontSize: 20,
                color: 'black',
            },
        });

    export deafult Dugme

    Nacin na koji se ova komponenta kasnije upotrebljava je apsolutno isti kao i u react-u, kao i način slanja zahteva bekendu.
