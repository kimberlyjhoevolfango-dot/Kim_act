
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { loadNotes, saveNotes } from './StorageService';
import NoteItem from './NoteItem';
import styles from './styles';
// ngadi an pag export para sa pag function san app
export default function App() {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [loading, setLoading] = useState(true);

  // Ngadi naman an pag read kapag an save notes when an app nag start
  useEffect(() => {
    const getSavedNotes = async () => {
      try {
        const savedNotes = await loadNotes();
        setNotes(savedNotes);
      } catch (error) {
        console.error('Could not load notes:', error);
        Alert.alert('Storage error', 'Could not load saved notes.');
      } finally {
        setLoading(false);
      }
    };

    getSavedNotes();
  }, []);


  // ngadi naman an sa pag create a new note para sa atun activity
  const addNote = async () => {
    const text = newNote.trim();

    if (!text) {
      Alert.alert('Empty note', 'Please enter a note first.');
      return;
    }

    const updatedNotes = [
      ...notes,
      {
        id: `${Date.now()}-${Math.random()}`,
        text: text,
      },
    ];

    try {
      await saveNotes(updatedNotes);
      setNotes(updatedNotes);
      setNewNote('');
    } catch (error) {
      console.error('Could not save note:', error);
      Alert.alert('Error', 'Could not save note.');
    }
  };

  // ngadi an sa pag edit san existing note
  const updateNote = async (id) => {
    const text = editingText.trim();

    if (!text) {
      Alert.alert('Empty note', 'A note cannot be blank.');
      return;
    }

    const updatedNotes = notes.map((note) =>
      note.id === id
        ? { ...note, text: text }
        : note
    );

    try {
      await saveNotes(updatedNotes);
      setNotes(updatedNotes);
      setEditingId(null);
      setEditingText('');
    } catch (error) {
      console.error('Could not update note:', error);
      Alert.alert('Error', 'Could not update note.');
    }
  };

  // DELETE: Remove a note.
  const deleteNote = async (id) => {
    const updatedNotes = notes.filter(
      (note) => note.id !== id
    );

    try {
      await saveNotes(updatedNotes);
      setNotes(updatedNotes);
    } catch (error) {
      console.error('Could not delete note:', error);
      Alert.alert('Error', 'Could not delete note.');
    }
  };

  // ngadi naman an sa pag start san editing note
  const startEditing = (note) => {
    setEditingId(note.id);
    setEditingText(note.text);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>
          Loading saved notes...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>My Notes</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={newNote}
          onChangeText={setNewNote}
          placeholder="Write a new note..."
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={addNote}
        >
          <Text style={styles.buttonText}>Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No notes yet. Add your first note!
          </Text>
        }
        renderItem={({ item }) => (
          <NoteItem
            note={item}
            isEditing={editingId === item.id}
            editingText={editingText}
            onChangeEditingText={setEditingText}
            onStartEdit={() => startEditing(item)}
            onSaveEdit={() => updateNote(item.id)}
            onCancelEdit={() => {
              setEditingId(null);
              setEditingText('');
            }}
            onDelete={() => deleteNote(item.id)}
          />
        )}
      />
    </SafeAreaView>
  );
}
