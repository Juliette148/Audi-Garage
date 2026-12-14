import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import CarCard from "../../components/CarCard";
import SearchBar from "../../components/SearchBar";

const BASE_API =
  'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/all-vehicles-model/records?where=make%3D%22Audi%22%20AND%20year%3E%3D2005&limit=100';

// Normalise proprement les noms de modèles (ex: "RS e-tron GT", "RS 3", "RS Q8", "TT RS", "e-tron GT", "A4")
export function getBaseModel(model) {
  const clean = model.trim();
  if (/^RS[\s-]?e-tron/i.test(clean)) {
    return "RS e-tron GT";
  }
  if (/^RS[\s-]?Q\d/i.test(clean)) {
    const match = clean.match(/^RS[\s-]?(Q\d)/i);
    return `RS ${match[1].toUpperCase()}`;
  }
  const rsMatch = clean.match(/^RS[\s-]?(\d)/i);
  if (rsMatch) {
    return `RS ${rsMatch[1]}`;
  }
  if (/^TT[\s-]?RS/i.test(clean)) {
    return "TT RS";
  }
  if (/^e-tron[\s-]?GT/i.test(clean)) {
    return "e-tron GT";
  }
  return clean.split(" ")[0];
}

export default function CatalogueScreen() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    // On récupère 3 pages de 100 (300 véhicules) en parallèle pour couvrir toute la gamme Audi
    Promise.all([
      fetch(`${BASE_API}&offset=0`).then((res) => res.json()),
      fetch(`${BASE_API}&offset=100`).then((res) => res.json()),
      fetch(`${BASE_API}&offset=200`).then((res) => res.json()),
    ])
      .then(([page1, page2, page3]) => {
        const rawCars = [
          ...(page1.results || []),
          ...(page2.results || []),
          ...(page3.results || []),
        ];

        const seenBaseModels = new Set();
        const uniqueBaseCars = rawCars.filter((car) => {
          const baseModel = getBaseModel(car.model).toUpperCase();
          if (seenBaseModels.has(baseModel)) {
            return false;
          }
          seenBaseModels.add(baseModel);
          return true;
        });

        uniqueBaseCars.sort((a, b) =>
          getBaseModel(a.model).localeCompare(getBaseModel(b.model))
        );

        setCars(uniqueBaseCars);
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
    const id = `${getBaseModel(car.model)}-${car.year}-${car.trany}`;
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
    `audi ${getBaseModel(car.model)}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        <Text style={styles.titleRed}>Audi</Text> Garage
      </Text>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Rechercher un modèle (ex: A4, Q5, RS...)"
      />
      <FlatList
        data={filteredCars}
        keyExtractor={(item) => getBaseModel(item.model)}
        renderItem={({ item }) => (
          <CarCard
            car={item}
            isFavorite={favorites.includes(`${getBaseModel(item.model)}-${item.year}-${item.trany}`)}
            onToggleFavorite={toggleFavorite}
            onPress={(imageUrl) =>
              router.push({
                pathname: "/detail",
                params: {
                  model: getBaseModel(item.model),
                  year: item.year,
                  fueltype1: item.fueltype1,
                  trany: item.trany,
                  displ: item.displ,
                  cylinders: item.cylinders,
                  comb08: item.comb08,
                  imageUrl: imageUrl,
                  combe: item.combe,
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