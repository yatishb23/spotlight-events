import { View, SafeAreaView } from "react-native";
import { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default function Container({ children }: Props) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0f1115" }}>
      <View
        style={{
          flex: 1,
          padding: 20
        }}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}