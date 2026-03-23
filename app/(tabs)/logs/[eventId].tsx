import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, StatusBar, Platform, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { fetchEventLogs, type ApiLog } from "@/constants/mock-api";

export default function LogsScreen() {
  const { eventId } = useLocalSearchParams();
  const [logs, setLogs] = useState<ApiLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const eventIdString = useMemo(() => (typeof eventId === "string" ? eventId : eventId?.[0]), [eventId]);

  useEffect(() => {
    let mounted = true;

    const loadLogs = async () => {
      if (!eventIdString) {
        setError("Missing event id");
        setLoading(false);
        return;
      }

      try {
        setError(null);
        const data = await fetchEventLogs(eventIdString);
        if (mounted) {
          setLogs(data);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to fetch logs");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadLogs();

    return () => {
      mounted = false;
    };
  }, [eventIdString]);

  const successCount = logs.filter((l) => l.status === "SUCCESS").length;
  const failureCount = logs.filter((l) => l.status === "FAILED").length;

  if (loading) {
    return (
      <View style={styles.screen}>
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={styles.loaderText}>Fetching logs...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <View style={styles.statsBar}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total Scans</Text>
          <Text style={styles.statValue}>{logs.length}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Successful</Text>
          <Text style={[styles.statValue, { color: "#22c55e" }]}>{successCount}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Failed</Text>
          <Text style={[styles.statValue, { color: "#ef4444" }]}>{failureCount}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {logs.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="list-outline" size={48} color="#262626" />
            </View>
            <Text style={styles.emptyText}>No activity recorded yet</Text>
            <Text style={styles.emptySubtext}>Validation logs will appear here in real-time</Text>
          </View>
        ) : (
          <View style={styles.logsContainer}>
            <Text style={styles.logsTitle}>VALIDATION HISTORY</Text>
            {logs.map((log, index) => (
              <View key={log.id} style={styles.logEntry}>
                <View style={styles.logIndicator}>
                  <Ionicons
                    name={log.status === "SUCCESS" ? "checkmark-circle" : "close-circle"}
                    size={20}
                    color={log.status === "SUCCESS" ? "#22c55e" : "#ef4444"}
                  />
                </View>

                <View style={styles.logContent}>
                  <View style={styles.logHeader}>
                    <Text style={styles.logTime}>{log.time}</Text>
                    <Text style={[styles.statusTag, { color: log.status === "SUCCESS" ? "#22c55e" : "#ef4444" }]}>
                      {log.status}
                    </Text>
                  </View>
                  <Text style={styles.logMsg}>{log.msg}</Text>
                  {log.attendee !== "Unknown" && <Text style={styles.attendee}>{log.attendee}</Text>}
                </View>

                {index < logs.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  statsBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#171717",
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
  statBox: {
    flex: 1,
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "#262626",
    borderRadius: 4,
    paddingVertical: 10,
    alignItems: "center",
  },
  statLabel: {
    color: "#737373",
    fontSize: 10,
    fontWeight: "600",
    marginBottom: 4,
  },
  statValue: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "800",
  },
  container: {
    padding: 16,
    flexGrow: 1,
  },
  errorText: {
    color: "#ef4444",
    fontSize: 12,
    marginBottom: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },
  emptyIcon: {
    marginBottom: 20,
  },
  emptyText: {
    color: "#737373",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  emptySubtext: {
    color: "#404040",
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
  logsContainer: {
    gap: 0,
  },
  logsTitle: {
    color: "#525252",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  logEntry: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    paddingVertical: 12,
  },
  logIndicator: {
    paddingTop: 2,
  },
  logContent: {
    flex: 1,
    gap: 4,
  },
  logHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  logTime: {
    color: "#737373",
    fontSize: 12,
    fontWeight: "600",
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
  statusTag: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  logMsg: {
    color: "#d4d4d4",
    fontSize: 13,
    lineHeight: 18,
  },
  attendee: {
    color: "#a3a3a3",
    fontSize: 11,
    marginTop: 2,
  },
  divider: {
    marginVertical: 0,
    borderBottomWidth: 1,
    borderBottomColor: "#171717",
  },
});
