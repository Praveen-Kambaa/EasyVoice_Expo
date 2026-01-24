import React from "react";
import { Text, StyleSheet } from "react-native";

const NoteItem = ({ note }) => {
  return <Text style={styles.note}>📝 {note.text}</Text>;
};

const styles = StyleSheet.create({
  note: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
});

export default NoteItem;
