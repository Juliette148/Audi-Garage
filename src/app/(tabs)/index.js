import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {ActivityIndicator,FlatList,StyleSheet,Text,TouchableOpacity,View,} from "react-native";
import CarCard from "../../components/CarCard";
import Filter from "../../components/Filter";
import SearchBar from "../../components/SearchBar";

const BASE_API =
  'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/all-vehicles-model/records?where=make%3D%22Audi%22%20AND%20year%3E%3D2005&limit=100';

// Liste des modèles Audi dont le nom comporte deux mots
const MODELES_DEUX_MOTS = [
  "RS e-tron GT",
  "RS Q8",
  "RS Q3",
  "RS 3",
  "RS 4",
  "RS 5",
  "RS 6",
  "RS 7",
  "TT RS",
  "e-tron GT",
];

// Nettoie le nom du modèle pour éviter les doublons (ex: "A4 quattro" -> "A4")
export function getBaseModel(model) {
  const nomPropre = model.trim();
  const modeleSpecial = MODELES_DEUX_MOTS.find((nom) =>
    nomPropre.toLowerCase().startsWith(nom.toLowerCase())
  );
  if (modeleSpecial) {
    return modeleSpecial;
  }
  return nomPropre.split(" ")[0];
}

export default function CatalogueScreen() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFuel, setSelectedFuel] = useState("");
  const [selectedTrany, setSelectedTrany] = useState("");
  const [year, setYear] = useState("");

  useEffect(() => {
    Promise.all([
      fetch(`${BASE_API}&offset=0`).then((res) => res.json()),
      fetch(`${BASE_API}&offset=100`).then((res) => res.json()),
      fetch(`${BASE_API}&offset=200`).then((res) => res.json()),
    ])
      .then(([page1, page2, page3]) => {
        const toutesLesVoitures = [
          ...(page1.results || []),
          ...(page2.results || []),
          ...(page3.results || []),
        ];

        const modelesDejaVus = [];
        const voituresUniques = toutesLesVoitures.filter((car) => {
          const modele = getBaseModel(car.model).toUpperCase();
          if (modelesDejaVus.includes(modele)) {
            return false;
          }
          modelesDejaVus.push(modele);
          return true;
        });

        voituresUniques.sort((a, b) =>
          getBaseModel(a.model).localeCompare(getBaseModel(b.model))
        );

        setCars(voituresUniques);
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
    const nouveauxFavoris = favorites.includes(id)
      ? favorites.filter((favId) => favId !== id)
      : [...favorites, id];

    setFavorites(nouveauxFavoris);
    AsyncStorage.setItem("favoris", JSON.stringify(nouveauxFavoris));
  }

  function resetFilters() {
    setSelectedFuel("");
    setSelectedTrany("");
    setYear("");
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#d32f2f" />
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

  const filteredCars = cars.filter((car) => {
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

    return matchSearch && matchFuel && matchTrany && matchYear;
  });

  const hasActiveFilters =
    selectedFuel !== "" || selectedTrany !== "" || year.length === 4;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        <Text style={styles.titleRed}>Audi</Text> Garage
      </Text>

      <View style={styles.searchRow}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un modèle (ex: A4, Q5, RS...)"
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
        data={filteredCars}
        extraData={favorites}
        keyExtractor={(item) => getBaseModel(item.model)}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Aucun véhicule ne correspond à vos critères.
          </Text>
        }
        renderItem={({ item }) => (
          <CarCard
            car={item}
            isFavorite={favorites.includes(
              `${getBaseModel(item.model)}-${item.year}-${item.trany}`
            )}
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
    marginBottom: 16,
  },
  titleRed: {
    color: "#d32f2f",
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
  errorText: {
    color: "#d32f2f",
    fontSize: 16,
    textAlign: "center",
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    fontSize: 16,
    marginTop: 40,
  },
});