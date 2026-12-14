import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

export default function Detail() {

    //Récupération des informations du véhicule
    const { model, year, fueltype1, trany, displ, cylinders, comb08, combe } = useLocalSearchParams();

    //liste des favoris et identifiant du véhicule
    const [favorites, setFavorites] = useState([]);
    const id = `${model}-${year}-${trany}`;

    //récupération des favoris sauvegardés
    useEffect(() => {
        AsyncStorage.getItem("favoris").then((sauvegarde) => {
            if (sauvegarde !== null) {
                setFavorites(JSON.parse(sauvegarde));
            }
        });
    }, []);

    //Ajout ou suppression du véhicule dans les favoris
    function toggleFavorite() {
        let nouveauxFavoris;

        if (favorites.includes(id)) {
            nouveauxFavoris = favorites.filter((favId) => favId !== id);
        } else {
            nouveauxFavoris = [...favorites, id];
        }

        //mise à jour et sauvegarde des favoris
        setFavorites(nouveauxFavoris);
        AsyncStorage.setItem("favoris", JSON.stringify(nouveauxFavoris));
    }

    return (
        <View style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "flex-start",
            padding: 24,
            paddingTop: 120
        }}>
            <Stack.Screen options={{ title: model }} />

            {/*nom du véhicule */}
            <Text style={{ fontSize: 28, fontWeight: "bold" }}>
                <Text style={{ color: "#d32f2f" }}>Audi</Text> {model}
            </Text>

            {/*tableau des caractéristiques*/}
            <View style={{
                borderWidth: 1,
                borderColor: "black",
                borderRadius: 15,
                width: "100%",
                marginTop: 200,
                padding: 10
            }}>

                <Text style={{ fontWeight: "bold", textAlign: "center" }}>
                    Caractéristiques
                </Text>

                <View style={{ borderBottomWidth: 1, marginVertical: 5 }} />

                <Text>Année : {year}</Text>

                <View style={{ borderBottomWidth: 1, marginVertical: 5 }} />

                <Text>Carburant : {fueltype1}</Text>

                <View style={{ borderBottomWidth: 1, marginVertical: 5 }} />

                {/*conversion de la consommation selon le carburant */}
                <Text>Consommation : {fueltype1 === "Electricity"
                    ? (Number(combe) / 1.609344).toFixed(1) + " kWh/100 km"
                    : (235.215 / Number(comb08)).toFixed(1) + " L/100 km"}
                </Text>

                <View style={{ borderBottomWidth: 1, marginVertical: 5 }} />

                {/*Cas des véhicules électriques*/}
                <Text>Cylindrée : {fueltype1 === "Electricity" ? "Non applicable" : displ + " L"}</Text>

                <View style={{ borderBottomWidth: 1, marginVertical: 5 }} />

                <Text>Cylindres : {fueltype1 === "Electricity" ? "Non applicable" : cylinders}</Text>

                <View style={{ borderBottomWidth: 1, marginVertical: 5 }} />

                <Text>Boîte : {trany}</Text>

            </View>

            {/*bouton pour ajouter ou retirer le véhicule du garage*/}
            <Pressable onPress={toggleFavorite} style={{
                backgroundColor: "#d32f2f",
                padding: 12,
                borderRadius: 10,
                marginTop: 40,
                width: "100%",
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center"
            }}>
                <Ionicons
                    name={favorites.includes(id) ? "heart" : "heart-outline"}
                    size={24}
                    color="white"
                />

                <Text style={{ color: "white", fontWeight: "bold" }}>
                    {favorites.includes(id) ? "Retirer du Garage" : "Ajouter au Garage"}
                </Text>
            </Pressable>

        </View>
    );
}




