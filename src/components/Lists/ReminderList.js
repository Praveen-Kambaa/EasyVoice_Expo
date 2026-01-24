import React from 'react';
import { FlatList } from 'react-native';
import ListCard from './ListCard';

export default function ReminderList({ data }) {
  return (
    <FlatList
      data={data}
      keyExtractor={i => i.id}
      renderItem={({ item }) => (
        <ListCard
          title={item.message}
          subtitle={new Date(item.datetime).toLocaleString()}
        />
      )}
    />
  );
}
