import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function Detail() {
  // Récupération des informations du véhicule (avec comb08, combe et imageUrl)
  const { model, year, fueltype1, trany, displ, cylinders, comb08, combe, imageUrl } =
    useLocalSearchParams();

  // Liste des favoris et identifiant du véhicule
  const [favorites, setFavorites] = useState([]);
  const id = `${model}-${year}-${trany}`;

  // Récupération des favoris sauvegardés
  useEffect(() => {
    AsyncStorage.getItem("favoris").then((sauvegarde) => {
      if (sauvegarde !== null) {
        setFavorites(JSON.parse(sauvegarde));
      }
    });
  }, []);

  // Ajout ou suppression du véhicule dans les favoris
  function toggleFavorite() {
    let nouveauxFavoris;

    if (favorites.includes(id)) {
      nouveauxFavoris = favorites.filter((favId) => favId !== id);
    } else {
      nouveauxFavoris = [...favorites, id];
    }

    // Mise à jour et sauvegarde des favoris
    setFavorites(nouveauxFavoris);
    AsyncStorage.setItem("favoris", JSON.stringify(nouveauxFavoris));
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: model }} />

      {/* Nom du véhicule */}
      <Text style={styles.title}>
        <Text style={styles.titleRed}>Audi</Text> {model}
      </Text>

      {/* Image du véhicule */}
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.carImage}
          resizeMode="cover"
        />
      ) : null}

      {/* Tableau des caractéristiques */}
      <View style={styles.card}>
        <Text style={styles.cardHeader}>Caractéristiques</Text>

        <View style={styles.separator} />
        <Text>Année : {year}</Text>

        <View style={styles.separator} />
        <Text>Carburant : {fueltype1}</Text>

        <View style={styles.separator} />
        {/* Conversion de la consommation selon le carburant */}
        <Text>
          Consommation :{" "}
          {fueltype1 === "Electricity"
            ? (Number(combe) / 1.609344).toFixed(1) + " kWh/100 km"
            : (235.215 / Number(comb08)).toFixed(1) + " L/100 km"}
        </Text>

        <View style={styles.separator} />
        {/* Cas des véhicules électriques */}
        <Text>
          Cylindrée : {fueltype1 === "Electricity" ? "Non applicable" : displ + " L"}
        </Text>

        <View style={styles.separator} />
        <Text>
          Cylindres : {fueltype1 === "Electricity" ? "Non applicable" : cylinders}
        </Text>

        <View style={styles.separator} />
        <Text>Boîte : {trany}</Text>
      </View>

      {/* Bouton pour ajouter ou retirer le véhicule du garage */}
      <Pressable onPress={toggleFavorite} style={styles.favoriteButton}>
        <Ionicons
          name={favorites.includes(id) ? "heart" : "heart-outline"}
          size={24}
          color="white"
        />
        <Text style={styles.favoriteButtonText}>
          {favorites.includes(id) ? "Retirer du Garage" : "Ajouter au Garage"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    padding: 24,
    paddingTop: 24,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  titleRed: {
    color: "#d32f2f",
  },
  carImage: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 20,
    backgroundColor: "#f0f0f0",
  },
  card: {
    borderWidth: 1,
    borderColor: "black",
    borderRadius: 15,
    width: "100%",
    padding: 12,
  },
  cardHeader: {
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 16,
  },
  separator: {
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    marginVertical: 8,
  },
  favoriteButton: {
    backgroundColor: "#d32f2f",
    padding: 14,
    borderRadius: 10,
    marginTop: 24,
    width: "100%",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  favoriteButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});