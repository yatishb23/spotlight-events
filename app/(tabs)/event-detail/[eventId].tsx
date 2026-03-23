import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, SafeAreaView, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { fetchEventById, type ApiEvent } from "@/constants/mock-api";

export default function EventDetailScreen() {
  const { eventId } = useLocalSearchParams();
  const router = useRouter();
  const [event, setEvent] = useState<ApiEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const eventIdString = useMemo(() => (typeof eventId === "string" ? eventId : eventId?.[0]), [eventId]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!eventIdString) {
        setError("Missing event id");
        setLoading(false);
        return;
      }

      try {
        setError(null);
        const data = await fetchEventById(eventIdString);
        if (mounted) {
          setEvent(data);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to fetch event");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, [eventIdString]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={styles.loaderText}>Fetching event...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !event) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderWrap}>
          <Text style={styles.errorText}>{error ?? "Event not found"}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.eventInfo}>
        <Text style={styles.eventName}>{event.name}</Text>
        <View style={styles.eventMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={16} color="#737373" />
            <Text style={styles.metaText}>{event.date}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={16} color="#737373" />
            <Text style={styles.metaText}>{event.location}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="people-outline" size={16} color="#737373" />
            <Text style={styles.metaText}>{event.attendees} attendees</Text>
          </View>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <Text style={styles.actionsTitle}>EVENT MANAGEMENT</Text>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push(`/(tabs)/scanner/${event.id}`)}
          activeOpacity={0.7}
        >
          <View style={styles.actionIconContainer}>
            <Ionicons name="scan-outline" size={32} color="#ffffff" />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Launch Scanner</Text>
            <Text style={styles.actionDesc}>Scan QR codes to validate attendees</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#404040" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push(`/(tabs)/logs/${event.id}`)}
          activeOpacity={0.7}
        >
          <View style={styles.actionIconContainer}>
            <Ionicons name="list-outline" size={32} color="#ffffff" />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>View Logs</Text>
            <Text style={styles.actionDesc}>Check validation history and reports</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#404040" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Status</Text>
          <Text style={[styles.statValue, { color: event.status === "active" ? "#22c55e" : "#737373" }]}>
            {event.status.toUpperCase()}
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Capacity</Text>
          <Text style={styles.statValue}>{Math.round((1240 / 1500) * 100)}%</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  eventInfo: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#171717",
  },
  loaderWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loaderText: {
    color: "#a3a3a3",
    fontSize: 13,
  },
  errorText: {
    color: "#ef4444",
    fontSize: 13,
  },
  eventName: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 16,
  },
  eventMeta: {
    gap: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    color: "#a3a3a3",
    fontSize: 13,
  },
  actionsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  actionsTitle: {
    color: "#525252",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  actionCard: {
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "#262626",
    borderRadius: 4,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    backgroundColor: "#262626",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  actionContent: {
    flex: 1,
    gap: 4,
  },
  actionTitle: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  actionDesc: {
    color: "#737373",
    fontSize: 12,
  },
  statsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    flexDirection: "row",
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "#262626",
    borderRadius: 4,
    padding: 16,
    alignItems: "center",
  },
  statLabel: {
    color: "#737373",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 8,
  },
  statValue: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "800",
  },
});
