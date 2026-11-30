import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function CarCard({ car, onPress, isFavorite = false, onToggleFavorite }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.topRow}>
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            if (onToggleFavorite) onToggleFavorite(car);
          }}
        >
          <Ionicons
            name={isFavorite ? "heart" : "heart-outline"}
            size={24}
            color={isFavorite ? "#d32f2f" : "#333"}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.bottomRow}>
        <View>
          <Text style={styles.model}>Audi {car.model}</Text>
          <Text style={styles.info}>Année : {car.year}</Text>
          <Text style={styles.info}>Carburant : {car.fueltype1}</Text>
        </View>
        <Ionicons name="chevron-forward" size={24} color="#333" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 16,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  model: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111",
  },
  info: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },
});