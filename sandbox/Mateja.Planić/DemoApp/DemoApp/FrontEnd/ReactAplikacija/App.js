import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import PrikazFudbalera from './PrikazFudbalera';
import { useEffect, useState } from 'react';
import Dugme from './Dugme';
import Input from './Input';


export default function App() {
  const [fudbaleri, setFudbaleri] = useState([]);

  const[fudbaler,setFudbaler] = useState({
    id: 0,
    ime: '',
    prezime: '',
    tim: '',
    brGolova: 0,
    brAsistencija: 0
  })

  const[igrac,setIgrac] = useState({
    id: 0,
    ime: '',
    prezime: '',
    tim: '',
    brGolova: 0,
    brAsistencija: 0
  })

  const [fudbalskiIgrac,setFudbalskogIgraca] = useState({
    id: 0,
    ime: '',
    prezime: '',
    tim: '',
    brGolova: 0,
    brAsistencija: 0
  })

  const azurirajFudbalera = () =>{
    fetch("http://localhost:5261/api/azurirajfudbalera", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(fudbalskiIgrac)
    })
    .then(res => {
      if(res.ok) {
        alert('Fudbaler azuriran uspešno!');
      } else {
        alert('Greška prilikom azuriranja fudbalera.');
      }
    })
    .catch(err => alert('Greška: ' + err.message));
  };

  const izbrisiIgraca = () =>{
    fetch("http://localhost:5261/api/obrisifudbalera", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(igrac)
    })
    .then(res => {
      if(res.ok) {
        alert('Fudbaler izbrisan uspešno!');
      } else {
        alert('Greška prilikom brisanja fudbalera.');
      }
    })
    .catch(err => alert('Greška: ' + err.message));
  };

  const ucitajFudbalera=() =>{
    fetch('http://localhost:5261/api/dajfudbalere')
    .then((response) => response.json())
    .then((data) =>{
      setFudbaleri(data);
    })
    .catch((error)=>
    {
      console.error("Greska pri ucitavanju",error);
    });

  };

   const dodajFudbalera = () => {
    fetch("http://localhost:5261/api/dodajfudbalera", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(fudbaler)
    })
    .then(res => {
      if(res.ok) {
        alert('Fudbaler dodat uspešno!');
      } else {
        alert('Greška prilikom dodavanja fudbalera.');
      }
    })
    .catch(err => alert('Greška: ' + err.message));
  };


  return (
    <View style={styles.glavnidiv}>

    <View style={styles.inputi}>

      <Input fudbaler={fudbaler} setFudbaler={setFudbaler} setIgrac={setIgrac} setFudbalskiIgrac={setFudbalskogIgraca}></Input>

    </View>

    <View style={styles.prikazdiv}>


      <PrikazFudbalera fudbaleri={fudbaleri}>

      </PrikazFudbalera>

      <View style={styles.dugmici}>

      <Dugme tekst={"Prikazi igrace"} onPress={ucitajFudbalera}></Dugme>
      <Dugme tekst={"Dodaj Igraca"} onPress={dodajFudbalera}></Dugme>
      <Dugme tekst={"Izbrisi igraca"} onPress={izbrisiIgraca}></Dugme>
      <Dugme tekst={"Azuriraj igraca"} onPress={azurirajFudbalera}></Dugme>

      </View>

    </View>


    </View>
  );
}

const styles = StyleSheet.create({
  glavnidiv: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prikazdiv:{
    flexDirection: "column",
    gap: 20,
    alignItems:"center",
  
  },
  dugmici:{
    flexDirection: 'row', 
    flex: 1,
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
    width: "auto",
  },
});
