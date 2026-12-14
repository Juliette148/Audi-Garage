import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getBaseModel } from "../app/(tabs)/index";

const imageCache = {};

// Associe certains modèles particuliers à leur page Wikipédia exacte
const PAGES_WIKI = {
  allroad: "Audi_A4_allroad_quattro",
  "e-tron": "Audi_e-tron_(2018)",
  "e-tron GT": "Audi_e-tron_GT",
  "RS e-tron GT": "Audi_e-tron_GT",
  "RS 3": "Audi_RS_3",
  "RS 4": "Audi_RS_4",
  "RS 5": "Audi_A5",
  "RS 6": "Audi_RS_6",
  "RS 7": "Audi_A7",
  "RS Q8": "Audi_Q8",
  "TT RS": "Audi_TT",
  TTS: "Audi_TT",
};

function getWikiTitle(baseModel) {
  return PAGES_WIKI[baseModel] || `Audi_${baseModel.replaceAll(" ", "_")}`;
}

export default function CarCard({ car, onPress, isFavorite = false, onToggleFavorite }) {
  const baseModel = getBaseModel(car.model);
  const [imageUrl, setImageUrl] = useState(imageCache[baseModel] || null);

  useEffect(() => {
    // Si l'image est déjà en cache, on l'affiche directement
    if (imageCache[baseModel]) {
      setImageUrl(imageCache[baseModel]);
      return;
    }

    setImageUrl(null);
    let ignore = false;

    async function chargerPhotoWiki(titre) {
      const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titre)}`;
      const res = await fetch(url, {
        headers: { "User-Agent": "AudiGarageStudentApp/1.0" },
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.thumbnail?.source || data.originalimage?.source || null;
    }

    async function recupererImage() {
      try {
        let photoBrute = await chargerPhotoWiki(getWikiTitle(baseModel));

        // Secours pour les modèles électriques e-tron
        if (!photoBrute && baseModel.includes("e-tron")) {
          photoBrute = await chargerPhotoWiki("Audi_e-tron_(2018)");
        }

        if (!ignore && photoBrute) {
          const urlFinale = `https://wsrv.nl/?url=${encodeURIComponent(photoBrute)}&w=500`;
          imageCache[baseModel] = urlFinale;
          setImageUrl(urlFinale);
        }
      } catch (err) {
        console.log("Erreur chargement image :", baseModel, err);
      }
    }

    recupererImage();

    return () => {
      ignore = true;
    };
  }, [baseModel]);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <TouchableOpacity onPress={() => onToggleFavorite && onToggleFavorite(car)}>
          <Ionicons
            name={isFavorite ? "heart" : "heart-outline"}
            size={24}
            color={isFavorite ? "#d32f2f" : "#333"}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={() => onPress(imageUrl)}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.carImage}
            resizeMode="cover"
            onError={() => setImageUrl(null)}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="car-sport-outline" size={40} color="#aaa" />
          </View>
        )}

        <View style={styles.bottomRow}>
          <View>
            <Text style={styles.model}>Audi {baseModel}</Text>
            <Text style={styles.info}>Année : {car.year}</Text>
            <Text style={styles.info}>Carburant : {car.fueltype1}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#333" />
        </View>
      </TouchableOpacity>
    </View>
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
    marginBottom: 8,
  },
  carImage: {
    width: "100%",
    height: 150,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#f0f0f0",
  },
  imagePlaceholder: {
    width: "100%",
    height: 150,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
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