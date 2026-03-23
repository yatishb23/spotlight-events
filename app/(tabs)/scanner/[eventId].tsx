import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Alert } from "react-native";
import { BarCodeScanner } from "expo-barcode-scanner";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

type ScanResult = "success" | "failure" | null;

export default function EventScanner() {
  const { eventId } = useLocalSearchParams();
  const router = useRouter();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult>(null);
  const [lastScannedData, setLastScannedData] = useState<string>("");
  const [scanCount, setScanCount] = useState(0);

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  const handleScan = ({ data }: { data: string }) => {
    if (scanned) return;

    setLastScannedData(data);
    setScanCount((prev) => prev + 1);

    // Simulate validation - valid codes contain "VALID" or start with specific patterns
    const isValid = data.includes("VALID") || data.startsWith("EVT");

    setScanned(true);
    setScanResult(isValid ? "success" : "failure");
  };

  const resetScanner = () => {
    setScanned(false);
    setScanResult(null);
    setLastScannedData("");
  };

  const goBack = () => {
    if (scanResult) {
      resetScanner();
    } else {
      router.back();
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.statusText}>INITIALIZING SENSORS...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.centeredContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
        <Text style={styles.errorText}>CAMERA ACCESS DENIED</Text>
        <Text style={styles.errorSubtext}>Permission required to scan QR codes</Text>
        <TouchableOpacity style={styles.errorBtn} onPress={() => router.back()}>
          <Text style={styles.errorBtnText}>GO BACK</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show success state
  if (scanResult === "success") {
    return (
      <View style={styles.resultContainer}>
        <StatusBar barStyle="light-content" />
        <View style={styles.resultContent}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={72} color="#22c55e" />
          </View>
          <Text style={styles.resultTitle}>VALIDATION SUCCESSFUL</Text>
          <Text style={styles.resultCode}>ID: {lastScannedData}</Text>
          <Text style={styles.resultMessage}>Attendee verified and logged</Text>

          <View style={styles.scanStats}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Total Scans</Text>
              <Text style={styles.statValue}>{scanCount}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.successBtn} onPress={resetScanner}>
            <Ionicons name="scan-outline" size={20} color="#000" />
            <Text style={styles.successBtnText}>SCAN NEXT</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>RETURN TO EVENT</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Show failure state
  if (scanResult === "failure") {
    return (
      <View style={styles.resultContainer}>
        <StatusBar barStyle="light-content" />
        <View style={styles.resultContent}>
          <View style={styles.failureIcon}>
            <Ionicons name="close-circle" size={72} color="#ef4444" />
          </View>
          <Text style={styles.resultTitle}>VALIDATION FAILED</Text>
          <Text style={styles.resultCode}>ID: {lastScannedData}</Text>
          <Text style={styles.resultMessage}>Invalid or unregistered QR code</Text>

          <View style={styles.scanStats}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Total Scans</Text>
              <Text style={styles.statValue}>{scanCount}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.retryBtn} onPress={resetScanner}>
            <Ionicons name="reload-outline" size={20} color="#ffffff" />
            <Text style={styles.retryBtnText}>SCAN AGAIN</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>RETURN TO EVENT</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Scanner active state
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <BarCodeScanner
        onBarCodeScanned={scanned ? undefined : handleScan}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Header Overlay */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.closeBtn}>
          <Ionicons name="close" size={28} color="#ffffff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>ACTIVE SESSION</Text>
          <Text style={styles.headerSubtitle}>{eventId}</Text>
        </View>
      </View>

      {/* Scanner Frame */}
      <View style={styles.scannerContainer}>
        <View style={styles.dimmer} />
        <View style={styles.frameWrapper}>
          <View style={styles.scannerFrame}>
            {/* Corner brackets */}
            <View style={[styles.bracket, styles.topLeft]} />
            <View style={[styles.bracket, styles.topRight]} />
            <View style={[styles.bracket, styles.bottomLeft]} />
            <View style={[styles.bracket, styles.bottomRight]} />

            {/* Animated laser line */}
            <View style={styles.laserLine} />
          </View>
        </View>
        <View style={styles.dimmer} />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.instructionText}>Position QR code within the frame</Text>
        <View style={styles.scannerBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.badgeText}>SCANNER ACTIVE</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: "#0a0a0a",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  statusText: {
    color: "#525252",
    fontSize: 14,
    letterSpacing: 1,
    fontWeight: "700",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 8,
  },
  errorSubtext: {
    color: "#a3a3a3",
    fontSize: 13,
    marginBottom: 24,
  },
  errorBtn: {
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "#262626",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 4,
  },
  errorBtnText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "rgba(10, 10, 10, 0.85)",
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  closeBtn: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 22,
  },
  headerContent: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    color: "#737373",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  headerSubtitle: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 2,
  },
  scannerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  dimmer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  frameWrapper: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  scannerFrame: {
    width: 280,
    height: 280,
    borderWidth: 2,
    borderColor: "#22c55e",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  bracket: {
    position: "absolute",
    borderWidth: 2,
    borderColor: "#22c55e",
  },
  topLeft: {
    top: -8,
    left: -8,
    width: 24,
    height: 24,
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },
  topRight: {
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },
  bottomLeft: {
    bottom: -8,
    left: -8,
    width: 24,
    height: 24,
    borderTopWidth: 0,
    borderRightWidth: 0,
  },
  bottomRight: {
    bottom: -8,
    right: -8,
    width: 24,
    height: 24,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  laserLine: {
    width: "80%",
    height: 2,
    backgroundColor: "rgba(34, 197, 94, 0.5)",
    borderRadius: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: "rgba(10, 10, 10, 0.85)",
    alignItems: "center",
    gap: 12,
  },
  instructionText: {
    color: "#a3a3a3",
    fontSize: 12,
  },
  scannerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 3,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#22c55e",
  },
  badgeText: {
    color: "#22c55e",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  resultContainer: {
    flex: 1,
    backgroundColor: "#0a0a0a",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  resultContent: {
    width: "100%",
    alignItems: "center",
  },
  successIcon: {
    marginBottom: 20,
  },
  failureIcon: {
    marginBottom: 20,
  },
  resultTitle: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 8,
  },
  resultCode: {
    color: "#737373",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  resultMessage: {
    color: "#a3a3a3",
    fontSize: 13,
    marginBottom: 24,
  },
  scanStats: {
    width: "100%",
    marginBottom: 32,
    alignItems: "center",
  },
  statItem: {
    alignItems: "center",
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "#262626",
    borderRadius: 4,
    paddingHorizontal: 24,
    paddingVertical: 12,
    minWidth: 120,
  },
  statLabel: {
    color: "#737373",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 4,
  },
  statValue: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "800",
  },
  successBtn: {
    width: "100%",
    backgroundColor: "#22c55e",
    paddingVertical: 14,
    borderRadius: 4,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  successBtnText: {
    color: "#000000",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  retryBtn: {
    width: "100%",
    backgroundColor: "#ef4444",
    paddingVertical: 14,
    borderRadius: 4,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  retryBtnText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  backBtn: {
    width: "100%",
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "#262626",
    paddingVertical: 12,
    borderRadius: 4,
  },
  backBtnText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 0.5,
  },
});
