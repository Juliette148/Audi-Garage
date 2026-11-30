import { View, Text, StyleSheet, ScrollView } from "react-native";


export default function Garage() {
  /* A mettre dans le return une fois que CarCard est créé
    <View style={styles.container}>
      <Text>Mes favoris {favoris}</Text>
      <FlatList
        data={favoris}
        ListEmptyComponent={() => (
          <View style={styles.container}>
            <Text>Aucun favori pour le moment</Text>
          </View>
        )}
        renderItem={({ item }) => <CarCard car={item} />}
      />
    </View>
  */
  return (
    <View>
      <ScrollView contentContainerStyle={styles.container}>
        <Text>Écran en construction</Text>
      </ScrollView>
    
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
});