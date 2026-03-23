import { Redirect } from "expo-router";
import { useAuth } from "@/context/auth-context";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const { isLoading, isSignedIn } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#0a0a0a" }}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  if (isSignedIn) {
    return <Redirect href="/(tabs)/events" />;
  }

  return <Redirect href="/auth" />;
}