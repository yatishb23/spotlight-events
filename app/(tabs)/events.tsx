import React, { useState, useCallback, useEffect } from "react";
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, StyleSheet, StatusBar, RefreshControl, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/auth-context";
import { fetchEvents, type ApiEvent } from "@/constants/mock-api";

export default function EventsScreen() {
  const router = useRouter();
  const { user, refreshSession } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<ApiEvent[]>([]);

  const loadEvents = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    refreshSession();
    await loadEvents();
    setRefreshing(false);
  }, [loadEvents, refreshSession]);

  const getStatusColor = (status: ApiEvent["status"]) => {
    switch (status) {
      case "active":
        return "#22c55e";
      case "completed":
        return "#737373";
      case "upcoming":
        return "#f59e0b";
      default:
        return "#ffffff";
    }
  };

  const getStatusIcon = (status: ApiEvent["status"]) => {
    switch (status) {
      case "active":
        return "radio-button-on";
      case "completed":
        return "checkmark-done";
      case "upcoming":
        return "calendar";
      default:
        return "info";
    }
  };

  const activeCount = events.filter((event) => event.status === "active").length;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={styles.loaderText}>Fetching events...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ffffff" />}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome, {user?.name}!</Text>
          <Text style={styles.subtext}>Manage and monitor your events</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { borderLeftColor: "#22c55e" }]}>
            <Text style={styles.statValue}>{events.length}</Text>
            <Text style={styles.statLabel}>Total Events</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: "#f59e0b" }]}>
            <Text style={styles.statValue}>{activeCount}</Text>
            <Text style={styles.statLabel}>Active Now</Text>
          </View>
        </View>

        <View style={styles.eventsSection}>
          <Text style={styles.sectionTitle}>YOUR EVENTS</Text>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {events.map((event) => (
            <TouchableOpacity
              key={event.id}
              style={styles.eventCard}
              onPress={() => router.push(`/(tabs)/event-detail/${event.id}`)}
              activeOpacity={0.7}
            >
              <View style={styles.eventHeader}>
                <View style={styles.eventTitleContainer}>
                  <Text style={styles.eventName}>{event.name}</Text>
                  <View style={styles.statusBadge}>
                    <Ionicons
                      name={getStatusIcon(event.status) as any}
                      size={12}
                      color={getStatusColor(event.status)}
                    />
                    <Text style={[styles.statusText, { color: getStatusColor(event.status) }]}>
                      {event.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#404040" />
              </View>

              <View style={styles.eventDetails}>
                <View style={styles.detailRow}>
                  <Ionicons name="calendar-outline" size={14} color="#737373" />
                  <Text style={styles.detailText}>{event.date}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="location-outline" size={14} color="#737373" />
                  <Text style={styles.detailText}>{event.location}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="people-outline" size={14} color="#737373" />
                  <Text style={styles.detailText}>{event.attendees} attendees</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  content: {
    flex: 1,
  },
  loaderWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loaderText: {
    color: "#a3a3a3",
    fontSize: 13,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#171717",
  },
  greeting: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 4,
  },
  subtext: {
    color: "#737373",
    fontSize: 13,
  },
  statsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  statCard: {
    backgroundColor: "#171717",
    borderLeftWidth: 4,
    borderRadius: 4,
    padding: 16,
  },
  statValue: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 4,
  },
  statLabel: {
    color: "#a3a3a3",
    fontSize: 12,
    fontWeight: "600",
  },
  eventsSection: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    color: "#525252",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  errorText: {
    color: "#ef4444",
    marginBottom: 12,
    fontSize: 12,
  },
  eventCard: {
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "#262626",
    borderRadius: 4,
    padding: 16,
    marginBottom: 12,
  },
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  eventTitleContainer: {
    flex: 1,
    gap: 8,
  },
  eventName: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 2,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  eventDetails: {
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#262626",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    color: "#a3a3a3",
    fontSize: 12,
  },
});
