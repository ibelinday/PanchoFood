import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, ViewStyle } from "react-native";
import { useAuth } from "@/src/components/AuthProvider";
import { useFavorites } from "@/src/components/FavoritesProvider";

type Props = {
    productoId: string;
    nombre: string;
    size?: number;
    style?: ViewStyle;
    onFavoriteChange?: (isFavorite: boolean) => void;
};

export default function FavoriteButton({
    productoId,
    nombre,
    size = 20,
    style,
    onFavoriteChange,
}: Props) {
    const { user, isLoading: isAuthLoading } = useAuth();
    const {
        isFavorite,
        isLoading: isFavoritesLoading,
        toggleFavorite,
    } = useFavorites();
    const router = useRouter();
    const [isSaving, setIsSaving] = useState(false);
    const favorite = isFavorite(productoId);

    const handleToggle = async () => {
        if (isAuthLoading || isFavoritesLoading || isSaving) return;
        if (!user) {
            router.push({
                pathname: "/auth",
                params: { returnTo: `/productos/${productoId}` },
            });
            return;
        }

        setIsSaving(true);
        try {
            const added = await toggleFavorite({ id: productoId, nombre });
            onFavoriteChange?.(added);
        } catch (error: unknown) {
            Alert.alert(
                "No se pudo actualizar el favorito",
                error instanceof Error ? error.message : "Inténtalo nuevamente.",
            );
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={
                user
                    ? favorite ? "Quitar de favoritos" : "Añadir a favoritos"
                    : "Inicia sesión para usar favoritos"
            }
            accessibilityState={{
                disabled: isAuthLoading || isFavoritesLoading || isSaving,
                selected: favorite,
            }}
            disabled={isAuthLoading || isFavoritesLoading || isSaving}
            onPress={handleToggle}
            style={[styles.button, style]}
        >
            <Ionicons
                name={favorite ? "heart" : "heart-outline"}
                size={size}
                color={favorite ? "#df4b58" : "#4e545b"}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.96)",
        alignItems: "center",
        justifyContent: "center",
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.14,
        shadowRadius: 4,
    },
});
