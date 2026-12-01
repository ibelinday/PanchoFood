import type { ComponentProps } from "react";
import type { Ionicons } from "@expo/vector-icons";

export type IconName = ComponentProps<typeof Ionicons>["name"];

export type Categoria = {
    id: string;
    nombre: string;
};

export const categorias: Array<{
    id: string;
    nombre: string;
    color: string;
    icon: IconName;
}> = [
    { id: "beverages", nombre: "beverages", color: "#3498DB", icon: "wine-outline" },
    { id: "dairies", nombre: "dairies", color: "#85C1E9", icon: "water-outline" },
    { id: "snacks", nombre: "snacks", color: "#E0406A", icon: "fast-food-outline" },
    { id: "breakfasts", nombre: "breakfasts", color: "#F29639", icon: "cafe-outline" },
    { id: "desserts", nombre: "desserts", color: "#7E5EF2", icon: "ice-cream-outline" },
    { id: "chocolates", nombre: "chocolates", color: "#33312E", icon: "nutrition-outline" },
    {
        id: "biscuits-and-cakes",
        nombre: "biscuits-and-cakes",
        color: "#9C612B",
        icon: "pizza-outline",
    },
    {
        id: "cereals-and-potatoes",
        nombre: "cereals-and-potatoes",
        color: "#36B39C",
        icon: "leaf-outline",
    },
    { id: "meals", nombre: "meals", color: "#DE4335", icon: "restaurant-outline" },
    { id: "plant-based-foods", nombre: "plant-based-foods", color: "#43B965", icon: "leaf-outline" },
];