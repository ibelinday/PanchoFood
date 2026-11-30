import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Producto from "@/src/components/Producto";
import { useAuth } from "@/src/components/AuthProvider";
import { useFavorites } from "@/src/components/FavoritesProvider";
import { useTheme } from "@/src/components/ThemeProvider";

export default function FavoritosScreen() {
    const { colors } = useTheme();
    const { user, isLoading: isAuthLoading, error: authError, signOut } = useAuth();
    const {
        favorites,
        isLoading: isFavoritesLoading,
        error: favoritesError,
        refresh,
    } = useFavorites();
    const router = useRouter();
    const [actionError, setActionError] = useState<string | null>(null);

    const openAuth = () => {
        router.push({ pathname: "/auth", params: { returnTo: "/(tabs)/favoritos" } });
    };

    const handleSignOut = async () => {
        try {
            await signOut();
            setActionError(null);
        } catch (signOutError: unknown) {
            setActionError(
                signOutError instanceof Error
                    ? signOutError.message
                    : "No se pudo cerrar la sesión.",
            );
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.fondo }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.textoPrincipal }]}>Favoritos</Text>
                {user ? (
                    <Pressable accessibilityRole="button" onPress={handleSignOut}>
                        <Text style={[styles.signOut, { color: colors.principal }]}>
                            Cerrar sesión
                        </Text>
                    </Pressable>
                ) : null}
            </View>
            {isAuthLoading || (user && isFavoritesLoading) ? (
                <View style={styles.messageContainer}>
                    <ActivityIndicator size="large" color={colors.principal} />
                    <Text style={[styles.message, { color: colors.textoPrincipal }]}>
                        {isAuthLoading ? "Verificando sesión..." : "Cargando favoritos..."}
                    </Text>
                </View>
            ) : !user ? (
                <View style={styles.messageContainer}>
                    <Text style={[styles.message, { color: colors.textoPrincipal }]}>
                        {authError
                            ? "No se pudo verificar tu sesión."
                            : "Inicia sesión o regístrate para guardar y consultar tus favoritos."}
                    </Text>
                    {authError ? (
                        <Text style={[styles.error, { color: colors.textoPrincipal }]}>
                            {authError}
                        </Text>
                    ) : null}
                    <Pressable
                        accessibilityRole="button"
                        onPress={openAuth}
                        style={[styles.retryButton, { backgroundColor: colors.principal }]}
                    >
                        <Text style={styles.retryText}>Iniciar sesión / Registrarme</Text>
                    </Pressable>
                </View>
            ) : favoritesError || actionError ? (
                <View style={styles.messageContainer}>
                    <Text style={[styles.message, { color: colors.textoPrincipal }]}>
                        No se pudieron cargar los favoritos.
                    </Text>
                    <Text style={[styles.error, { color: colors.textoPrincipal }]}>
                        {actionError ?? favoritesError}
                    </Text>
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                            setActionError(null);
                            void refresh();
                        }}
                        style={[styles.retryButton, { backgroundColor: colors.principal }]}
                    >
                        <Text style={styles.retryText}>Reintentar</Text>
                    </Pressable>
                </View>
            ) : (
                <FlatList
                    data={favorites}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <Producto id={item.id} nombre={item.nombre} />
                    )}
                    contentContainerStyle={[
                        styles.listContent,
                        favorites.length === 0 && styles.emptyListContent,
                    ]}
                    ListEmptyComponent={
                        <Text style={[styles.message, { color: colors.textoPrincipal }]}>
                            Todavía no tienes productos favoritos. Toca el corazón de un producto
                            para agregarlo aquí.
                        </Text>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 16,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: 16,
        marginBottom: 12,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
    },
    signOut: {
        fontSize: 14,
        fontWeight: "600",
    },
    messageContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        gap: 12,
    },
    message: {
        fontSize: 16,
        textAlign: "center",
    },
    error: {
        fontSize: 13,
        textAlign: "center",
    },
    retryButton: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 8,
    },
    retryText: {
        color: "#ffffff",
        fontWeight: "700",
    },
    listContent: {
        paddingBottom: 24,
    },
    emptyListContent: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
    },
});