import { useState, useEffect } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from "react-native";
import { router } from "expo-router";
import CarCard from "../../components/CarCard";

const API_URL =
  'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/all-vehicles-model/records?where=make%3D%22Audi%22&limit=50';

export default function CatalogueScreen() {
  const [cars, setCars] = useState([]); //cars stock le tab des modèles audi
  const [loading, setLoading] = useState(true);//roue de vchargement
  const [error, setError] = useState(null); 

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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        <Text style={styles.titleRed}>Audi</Text> Garage
      </Text>

      <FlatList
        data={cars}
        keyExtractor={(item, index) => `${item.model}-${item.year}-${index}`}//1id/carte
        renderItem={({ item }) => (
          <CarCard
            car={item}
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