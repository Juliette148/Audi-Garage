import { Stack, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function Detail() {
    const { model, year, fueltype1, trany, displ, cylinders, comb08, combe } = useLocalSearchParams();

    return (
        <View style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 24
        }}>
            <Stack.Screen options={{ title: model }} />

            <Text style={{ fontSize: 28, fontWeight: "bold" }}>
                Audi {model}
            </Text>

            <Text>Année : {year}</Text>
            <Text>Carburant : {fueltype1}</Text>

            <Text>Consommation : {fueltype1 === "Electricity"
                ? (Number(combe) / 1.609344).toFixed(1) + " kWh/100 km"
                : (235.215 / Number(comb08)).toFixed(1) + " L/100 km"}
            </Text>

            <Text>Cylindrée : {fueltype1 === "Electricity" ? "Non applicable" : displ + " L"}</Text>

            <Text>Cylindres : {fueltype1 === "Electricity" ? "Non applicable" : cylinders}</Text>

            <Text>Boîte : {trany}</Text>

        </View>
    );
}






