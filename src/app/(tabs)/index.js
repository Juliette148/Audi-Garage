import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import CarCard from "../../components/CarCard";
import SearchBar from "../../components/SearchBar";

const API_URL =
  'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/all-vehicles-model/records?where=make%3D%22Audi%22&limit=50';

export default function CatalogueScreen() {
  const [cars, setCars] = useState([]); //cars stock le tab des modèles audi
  const [loading, setLoading] = useState(true); //roue de chargement
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Erreur réseau lors de la récupération des données");
        }
        return response.json();
      })
      .then((data) => {
        setCars(data.results || []);//1fois
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
   
  }, []);
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem("favoris").then((sauvegarde) => {
      if (sauvegarde !== null) {
        setFavorites(JSON.parse(sauvegarde));
      }
    });
    }, [])
  );


  function toggleFavorite(car) {
    const id = `${car.model}-${car.year}-${car.trany}`;
    let nouveauxFavoris;
    if (favorites.includes(id)) {
      nouveauxFavoris = favorites.filter((favId) => favId !== id);
    } else {
      nouveauxFavoris = [...favorites, id];
    }
    setFavorites(nouveauxFavoris);
    AsyncStorage.setItem("favoris", JSON.stringify(nouveauxFavoris));
  }


  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="red" />
        <Text style={styles.statusText}>Chargement des modèles Audi...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const filteredCars = cars.filter((car) =>
    `audi ${car.model}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        <Text style={styles.titleRed}>Audi</Text> Garage
      </Text>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Rechercher un modèle (ex: A4, Q5...)"
      />
      <FlatList
        data={filteredCars}
        keyExtractor={(item, index) => `${item.model}-${item.year}-${index}`}
        renderItem={({ item }) => (
          <CarCard
            car={item}
            isFavorite={favorites.includes(`${item.model}-${item.year}-${item.trany}`)}
            onToggleFavorite={toggleFavorite}
            onPress={() =>
              router.push({
                pathname: "/detail",
                params: {
                  model: item.model,
                  year: item.year,
                  fueltype1: item.fueltype1,
                  trany: item.trany,
                  displ: item.displ,
                  cylinders: item.cylinders,
                  comb08: item.comb08,
                },
              })
            }
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 16,
    paddingTop: 50,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111",
    marginBottom: 16,
  },
  titleRed: {
    color: "#d32f2f",
  },
  statusText: {
    marginTop: 10,
    color: "#555",
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 16,
    textAlign: "center",
  },
});