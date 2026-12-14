import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const imageCache = {};

function getBaseModel(model) {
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

// Associe chaque modèle à sa page Wikipédia officielle (avec photo garantie)
function getWikiPageTitle(baseModel) {
  const map = {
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
  return map[baseModel] || `Audi_${baseModel.replace(/\s+/g, "_")}`;
}

export default function CarCard({ car, onPress, isFavorite = false, onToggleFavorite }) {
  const baseModel = getBaseModel(car.model);
  const [imageUrl, setImageUrl] = useState(imageCache[baseModel] || null);

  useEffect(() => {
    if (imageCache[baseModel]) {
      setImageUrl(imageCache[baseModel]);
      return;
    }

    setImageUrl(null);
    let isCancelled = false;

    async function fetchWikiSummary(title) {
      const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
      const response = await fetch(url, {
        headers: {
          "User-Agent": "AudiGarageStudentApp/1.0 (contact@example.com)",
        },
      });
      if (!response.ok) return null;
      const data = await response.json();
      return data.thumbnail?.source || data.originalimage?.source || null;
    }

    async function fetchCarImage() {
      try {
        const pageTitle = getWikiPageTitle(baseModel);
        let rawUrl = await fetchWikiSummary(pageTitle);

        // Secours si la page Wikipédia n'a pas d'image principale exposée
        if (!rawUrl && baseModel.includes("e-tron")) {
          rawUrl = await fetchWikiSummary("Audi_e-tron_(2018)");
        }

        if (!isCancelled && rawUrl) {
          const proxiedUrl = "https://wsrv.nl/?url=" + encodeURIComponent(rawUrl) + "&w=500";
          imageCache[baseModel] = proxiedUrl;
          setImageUrl(proxiedUrl);
        }
      } catch (error) {
        console.log("Erreur image pour", baseModel, ":", error);
      }
    }

    fetchCarImage();

    return () => {
      isCancelled = true;
    };
  }, [baseModel]);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <TouchableOpacity
          onPress={() => {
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