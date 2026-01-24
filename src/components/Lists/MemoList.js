import React from 'react';
import { FlatList } from 'react-native';
import ListCard from './ListCard';

export default function MemoList({ data }) {
  return (
    <FlatList
      data={data}
      keyExtractor={i => i.id}
      renderItem={({ item }) => (
        <ListCard
          title={item.text}
          subtitle={new Date(item.date).toLocaleString()}
        />
      )}
    />
  );
}
