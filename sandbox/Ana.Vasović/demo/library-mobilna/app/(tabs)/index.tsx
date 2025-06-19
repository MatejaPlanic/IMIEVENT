// App.tsx
import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type Book = {
  id: string;
  title: string;
  author: string;
  year: string;
  rating: number;
};

const apiUrl = "http://192.168.1.9:5267/api/library";


export default function App() {
  const [books, setBooks] = useState<Book[]>([]);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState('');
  const [rating, setRating] = useState('');

  const [editingBook, setEditingBook] = useState<Book | null>(null);

   useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch(apiUrl);
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error("Greška prilikom dohvatanja knjiga:", error);
    }
  };


  const clearForm = () => {
    setTitle('');
    setAuthor('');
    setYear('');
    setRating('');
    setEditingBook(null);
  };

  const addOrEditBook = () => {
    if (title.trim() === '' || author.trim() === '' || year.trim() === '' || rating.trim() === '') {
      Alert.alert('Greška', 'Popunite sva polja.');
      return;
    }

    if (editingBook) {
      // Izmena knjige
      const updatedBook: Book = {
        ...editingBook,
        title,
        author,
        year,
        rating: parseFloat(rating),
      };

      setBooks(books.map((b) => (b.id === updatedBook.id ? updatedBook : b)));
      clearForm();
    } else {
      // Dodavanje nove knjige
       const newBook: Book = {
        id: (Math.random() * 10000).toString(),
        title,
        author,
        year,
        rating: parseFloat(rating),
      };

      setBooks([...books, newBook]);
      clearForm();
      
      }
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    setTitle(book.title);
    setAuthor(book.author);
    setYear(book.year);
    setRating(book.rating.toString());
  };

  const handleDelete = (id: string) => {
    Alert.alert('Potvrda', 'Da li ste sigurni da želite da obrišete ovu knjigu?', [
      { text: 'Ne' },
      {
        text: 'Da',
        onPress: () => {
          setBooks(books.filter((b) => b.id !== id));
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>📚 Moja Biblioteka</Text>

      <TextInput
        style={styles.input}
        placeholder="Naslov knjige"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={styles.input}
        placeholder="Autor"
        value={author}
        onChangeText={setAuthor}
      />
      <TextInput
        style={styles.input}
        placeholder="Godina"
        keyboardType="numeric"
        value={year}
        onChangeText={setYear}
      />
      <TextInput
        style={styles.input}
        placeholder="Ocena (1-5)"
        keyboardType="numeric"
        value={rating}
        onChangeText={setRating}
      />

      <Button title={editingBook ? 'Sačuvaj izmene' : 'Dodaj knjigu'} onPress={addOrEditBook} />

      <FlatList
        data={books}
        keyExtractor={(item) => item.id}
        style={styles.list}
        renderItem={({ item }) => (
          <View style={styles.bookItem}>
            <Text style={styles.bookTitle}>{item.title}</Text>
            <Text>{item.author} • {item.year} • Ocena: {item.rating}</Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.editButton} onPress={() => handleEdit(item)}>
                <Text style={styles.buttonText}>Izmeni</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.id)}>
                <Text style={styles.buttonText}>Obriši</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fafafa',
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#bbb',
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
  list: {
    marginTop: 20,
  },
  bookItem: {
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 3,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 10,
    justifyContent: 'space-between',
  },
  editButton: {
    backgroundColor: '#4CAF50',
    padding: 8,
    borderRadius: 6,
    flex: 1,
    marginRight: 5,
  },
  deleteButton: {
    backgroundColor: '#f44336',
    padding: 8,
    borderRadius: 6,
    flex: 1,
    marginLeft: 5,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});








