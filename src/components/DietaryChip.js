import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

export default function DietaryChip({ label, selected, onPress, icon }) {
  return (
    <TouchableOpacity 
    onPress={onPress} 
    style={[styles.container, selected ? styles.selected : null]} 
    activeOpacity={0.85}>
      <View style={styles.inner}>
        <MaterialCommunityIcons 
        name={icon} 
        size={28} 
        color={selected ? "#0f9b45" : "#6c6c6c"} 
        />
        <Text style={[styles.label, selected ? styles.labelSelected : null]}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ededed",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginBottom: 12,
  },
  inner: {
    alignItems: "center",
  },
  label: {
    marginTop: 8,
    fontSize: 14,
    color: "#333",
    textAlign: "center",
    fontWeight: "600",
  },
  selected: {
    borderColor: "#0f9b45",
    backgroundColor: "#e8f9ee",
  },
  labelSelected: {
    color: "#0f9b45",
  },
});
