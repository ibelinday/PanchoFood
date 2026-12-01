import { useTheme } from "@/src/components/ThemeProvider";
import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function RootLayout() {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    const tabBarStyle = {
        ...styles.tabBar,
        backgroundColor: colors.fondo,
        height: Platform.OS === "ios" ? 54 + insets.bottom : 54,
        paddingBottom: Platform.OS === "ios" ? Math.max(insets.bottom, 8) : 8,
        bottom: Platform.OS === "ios" ? -insets.bottom : 0,
    };

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.principal,
                tabBarInactiveTintColor: "#85808a",
                tabBarShowLabel: true,
                tabBarLabelStyle: styles.tabBarLabel,
                tabBarStyle,
                sceneStyle: {
                    paddingBottom: 0,
                    backgroundColor: colors.fondo,
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Inicio",
                    tabBarIcon: ({ color, size }) => (
                        <Feather name="home" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="favoritos"
                options={{
                    title: "Favoritos",
                    tabBarIcon: ({ color, size }) => (
                        <Feather name="heart" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="explorar"
                options={{
                    title: "Explorar",
                    tabBarIcon: ({ color, size }) => (
                        <Feather name="grid" size={size} color={color} />
                    ),
                }}
            />
            {/* La ruta dinámica de categoría no debe registrarse como pestaña fija */}
            <Tabs.Screen name="categorias/[nombre]" options={{ href: null }} />
            <Tabs.Screen name="marcas/[nombre]" options={{ href: null }} />
            <Tabs.Screen name="etiquetas/[nombre]" options={{ href: null }} />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        paddingTop: 7,
        borderRadius: 0,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "rgba(166, 81, 125, 0.2)",
        elevation: 0,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        backgroundColor: "#f5f2f5",
    },
    tabBarLabel: {
        fontSize: 11,
        fontWeight: "600",
        marginTop: 2,
    },
});