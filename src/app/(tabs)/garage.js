import { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from "react-native";
import { router, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CarCard from "../../components/CarCard";
import SearchBar from "../../components/SearchBar";

const API_URL =
  'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/all-vehicles-model/records?where=make%3D%22Audi%22&limit=50';


export default function Garage() {
  const [cars, setCars] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function chargerVoitures() {
      const response = await fetch(API_URL);
      const data = await response.json();
      setCars(data.results || []);
    }

    chargerVoitures();
  }, []);

  useFocusEffect(
    useCallback(() => {
      async function chargerFavoris() {
        const sauvegarde = await AsyncStorage.getItem("favoris");
        if (sauvegarde !== null) {
          setFavorites(JSON.parse(sauvegarde));
        } else {
          setFavorites([]);
        }
      }

      chargerFavoris();
    }, [])
  );

  async function toggleFavorite(car) {
    const id = `${car.model}-${car.year}-${car.trany}`;
    let nouveauxFavoris;

    if (favorites.includes(id)) {
      nouveauxFavoris = favorites.filter((favId) => favId !== id);
    } else {
      nouveauxFavoris = [...favorites, id];
    }

    setFavorites(nouveauxFavoris);
    await AsyncStorage.setItem("favoris", JSON.stringify(nouveauxFavoris));
  }

  if (cars === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#d32f2f" />
        <Text style={styles.statusText}>Chargement de vos favoris...</Text>
      </View>
    );
  }

  const favorisFiltered = cars.filter((car) => {
    const id = `${car.model}-${car.year}-${car.trany}`;
    const estFavori = favorites.includes(id);
    const correspondRecherche = `audi ${car.model}`
      .toLowerCase()
      .includes(search.toLowerCase());

    return estFavori && correspondRecherche;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
         <Text style={styles.titleRed}>Mon </Text>Garage
      </Text>
      <Text style={styles.countText}>
        {favorisFiltered.length > 1 ? "Mes véhicules favoris" : "Mon véhicule favori"} {favorisFiltered.length} 
      </Text>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Rechercher dans mes favoris..."
      />

      <FlatList
        data={favorisFiltered}
        extraData={favorites}
        keyExtractor={(item, index) => `${item.model}-${item.year}-${index}`}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Aucun véhicule favori pour le moment.
          </Text>
        }
        renderItem={({ item }) => (
          <CarCard
            car={item}
            isFavorite={true}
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
    marginBottom: 4,
  },
  titleRed: {
    color: "#d32f2f",
  },
  countText: {
    fontSize: 16,
    color: "#555",
    marginBottom: 16,
  },
  statusText: {
    marginTop: 10,
    color: "#555",
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    fontSize: 16,
    marginTop: 40,
  },
});