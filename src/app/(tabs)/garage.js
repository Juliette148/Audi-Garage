import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {ActivityIndicator,FlatList,StyleSheet,Text,TouchableOpacity,View,} from "react-native";
import CarCard from "../../components/CarCard";
import Filter from "../../components/Filter";
import SearchBar from "../../components/SearchBar";
import { getBaseModel } from "./index";

const BASE_API =
  'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/all-vehicles-model/records?where=make%3D%22Audi%22%20AND%20year%3E%3D2005&limit=100';

export default function Garage() {
  const [cars, setCars] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [search, setSearch] = useState("");

  // States du formulaire de filtres
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFuel, setSelectedFuel] = useState("");
  const [selectedTrany, setSelectedTrany] = useState("");
  const [year, setYear] = useState("");

  useEffect(() => {
    async function chargerVoitures() {
      const [page1, page2, page3] = await Promise.all([
        fetch(`${BASE_API}&offset=0`).then((res) => res.json()),
        fetch(`${BASE_API}&offset=100`).then((res) => res.json()),
        fetch(`${BASE_API}&offset=200`).then((res) => res.json()),
      ]);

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
    const id = `${getBaseModel(car.model)}-${car.year}-${car.trany}`;
    let nouveauxFavoris;

    if (favorites.includes(id)) {
      nouveauxFavoris = favorites.filter((favId) => favId !== id);
    } else {
      nouveauxFavoris = [...favorites, id];
    }

    setFavorites(nouveauxFavoris);
    await AsyncStorage.setItem("favoris", JSON.stringify(nouveauxFavoris));
  }

  function resetFilters() {
    setSelectedFuel("");
    setSelectedTrany("");
    setYear("");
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
    const id = `${getBaseModel(car.model)}-${car.year}-${car.trany}`;
    const estFavori = favorites.includes(id);
    const matchSearch = `audi ${getBaseModel(car.model)}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchFuel =
      selectedFuel === "" ||
      (car.fueltype1 && car.fueltype1.includes(selectedFuel));
    const matchTrany =
      selectedTrany === "" ||
      (car.trany && car.trany.includes(selectedTrany));
    const matchYear =
      year.length < 4 || Number(car.year) === Number(year);

    return estFavori && matchSearch && matchFuel && matchTrany && matchYear;
  });

  const hasActiveFilters =
    selectedFuel !== "" || selectedTrany !== "" || year.length === 4;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        <Text style={styles.titleRed}>Mon </Text>Garage
      </Text>
      <Text style={styles.countText}>
        {favorisFiltered.length > 1 ? "Mes véhicules favoris" : "Mon véhicule favori"}{" "}
        {favorisFiltered.length}
      </Text>

      <View style={styles.searchRow}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher dans mes favoris..."
        />
        <TouchableOpacity
          style={[
            styles.filterButton,
            (showFilters || hasActiveFilters) && styles.filterButtonActive,
          ]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons
            name="options-outline"
            size={22}
            color={showFilters || hasActiveFilters ? "#fff" : "#333"}
          />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <Filter
          selectedFuel={selectedFuel}
          onSelectFuel={setSelectedFuel}
          selectedTrany={selectedTrany}
          onSelectTrany={setSelectedTrany}
          year={year}
          onChangeYear={setYear}
          onReset={resetFilters}
        />
      )}

      <FlatList
        data={favorisFiltered}
        extraData={favorites}
        keyExtractor={(item) => getBaseModel(item.model)}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {favorites.length === 0
              ? "Aucun véhicule favori pour le moment."
              : "Aucun favori ne correspond à vos filtres."}
          </Text>
        }
        renderItem={({ item }) => (
          <CarCard
            car={item}
            isFavorite={true}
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
                  combe: item.combe,
                  imageUrl: imageUrl,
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
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: "#d32f2f",
    borderColor: "#d32f2f",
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