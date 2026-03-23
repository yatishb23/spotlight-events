import { TouchableOpacity, Text } from "react-native";

type Props = {
  title: string;
  onPress: () => void;
};

export default function DarkButton({ title, onPress }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: "#3b82f6",
        padding: 14,
        borderRadius: 10,
        marginTop: 12
      }}
    >
      <Text
        style={{
          color: "#ffffff",
          textAlign: "center",
          fontWeight: "600",
          fontSize: 16
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}