                                                        React - instalacija i podešavanje

- potrebne stvari

  1. Node.js --- https://nodejs.org/en/download

     na linuksu u terminalu ukucati sledeću komandu sudo apt install nodejs npm

  2. npm (dolazi sa Node.js)

- početak sa radom u react-u:

  Skinite bilo koji editor koji podržava rad sa reactom (Visual Studio Code).

  Udjite u cmd (terminal ako ste na linuksu) i ukucajte sledeće komande:

        npx create-react-app moja-aplikacija  --- moja-aplikacija zamenite imenom koji želite za vašu aplikaciju
        cd moja-aplikacija  --- potrebno je ući direktno u folder vaše aplikacije
        npm start  --- pokrećemo aplikaciju

  Aplikacija će biti dostupna na http://localhost:3000.

  Primer pravljenja komponente u react-u:

        import React from 'react';

        function HelloWorld() {
            return <p>Hello, world</p>;
        }

        export default HelloWorld;

  Koriscenje komponenti (po difoltu glavni fajl ce biti App (.tsx typescript ili tacka .js javascript zavisi sta izaberete kada pravite react projekat )):

  import React from 'react';
  import HelloWorld from './HelloWorld'; // pretpostavimo da se fajl sa prethodnom komponentom zove ovako i da se nalazi u istom folderu

  function App() {
  return (
     // ovde koristite HelloWorld kao ime za tag
  );
  }

  export default App;

  Komponentu koristite isto kao i obican html tag.

  Primer slanja zahteva bekendu iz react-a:

  useEffect(() => {
  fetch("http://localhost:5261/api/ruta")
  .then((response) => response.json())
  .then((data) => setFudbaleri(data))
  .catch((error) =>
  console.error("Greska pri hvatanju podataka", error)
  );
  }, []);

  Ovde u fetch stavite rutu koju ste stavili za kontroler koji gađate.
