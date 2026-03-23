import React from "react";
import { Stack } from "expo-router";
import { useAuth } from "@/context/auth-context";
import { TouchableOpacity, Text, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function AuthenticatedLayout() {
  const { logout, user } = useAuth();

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        onPress: async () => {
          await logout();
        },
        style: "destructive",
      },
    ]);
  };

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: "#0a0a0a",
        },
        headerTintColor: "#ffffff",
        headerTitleStyle: {
          fontWeight: "800",
          fontSize: 16,
          color: "#ffffff",
        },
        headerRight: () => (
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={24} color="#ef4444" />
          </TouchableOpacity>
        ),
      }}
    >
      <Stack.Screen
        name="events"
        options={{
          title: "EVENTS",
          headerLeft: () => (
            <Text style={styles.headerUser}>{user?.name || "User"}</Text>
          ),
        }}
      />
      <Stack.Screen
        name="event-detail/[eventId]"
        options={{
          title: "EVENT DETAILS",
        }}
      />
      <Stack.Screen
        name="scanner/[eventId]"
        options={{
          title: "QR SCANNER",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="logs/[eventId]"
        options={{
          title: "SESSION LOGS",
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  logoutBtn: {
    marginRight: 16,
  },
  headerUser: {
    color: "#737373",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 16,
  },
});
