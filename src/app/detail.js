import { Stack, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function Detail() {
    const { model, year } = useLocalSearchParams();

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
        </View>
    );
}







