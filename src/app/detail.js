import { Stack, useLocalSearchParams } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";

export default function Detail() {
  const { model, year, imageUrl } = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: model }} />

      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.carImage}
          resizeMode="cover"
        />
      ) : null}

      <Text style={styles.title}>Audi {model}</Text>
      <Text style={styles.subtitle}>Année : {year}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  carImage: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginBottom: 20,
    backgroundColor: "#f0f0f0",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 16,
    marginTop: 6,
  },
});