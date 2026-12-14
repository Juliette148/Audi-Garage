import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

const CARBURANTS = [
  { label: "Tous", value: "" },
  { label: "Essence", value: "Gasoline" },
  { label: "Diesel", value: "Diesel" },
  { label: "Électrique", value: "Electricity" },
];

const BOITES = [
  { label: "Toutes", value: "" },
  { label: "Automatique", value: "Automatic" },
  { label: "Manuelle", value: "Manual" },
];

export default function Filter({
  selectedFuel,
  onSelectFuel,
  selectedTrany,
  onSelectTrany,
  year,
  onChangeYear,
  onReset,
}) {
  return (
    <View style={styles.panel}>
      <Text style={styles.label}>Carburant</Text>
      <View style={styles.row}>
        {CARBURANTS.map((item) => {
          const isSelected = selectedFuel === item.value;
          return (
            <TouchableOpacity
              key={item.label}
              style={[styles.chip, isSelected && styles.chipActive]}
              onPress={() => onSelectFuel(item.value)}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Boîte de vitesse</Text>
      <View style={styles.row}>
        {BOITES.map((item) => {
          const isSelected = selectedTrany === item.value;
          return (
            <TouchableOpacity
              key={item.label}
              style={[styles.chip, isSelected && styles.chipActive]}
              onPress={() => onSelectTrany(item.value)}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Année exacte</Text>
      <TextInput
        style={styles.input}
        value={year}
        onChangeText={onChangeYear}
        placeholder="Ex : 2018"
        placeholderTextColor="#888"
        keyboardType="numeric"
        maxLength={4}
      />

      <TouchableOpacity style={styles.resetButton} onPress={onReset}>
        <Text style={styles.resetText}>Réinitialiser les filtres</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 14,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
  },
  chipActive: {
    backgroundColor: "#d32f2f",
  },
  chipText: {
    fontSize: 13,
    color: "#333",
  },
  chipTextActive: {
    color: "#fff",
    fontWeight: "bold",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 15,
    color: "#111",
    marginBottom: 12,
  },
  resetButton: {
    alignItems: "center",
    paddingVertical: 6,
  },
  resetText: {
    color: "#d32f2f",
    fontWeight: "bold",
    fontSize: 14,
  },
});