import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/src/components/AuthProvider";
import {
    eliminarFavorito,
    guardarFavorito,
    obtenerFavoritos,
    subscribeFavoritos,
    type CambioFavorito,
    type ProductoFavorito,
} from "@/src/services/favorites.service";

type FavoritesContextValue = {
    favorites: ProductoFavorito[];
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    isFavorite: (productId: string) => boolean;
    toggleFavorite: (favorite: ProductoFavorito) => Promise<boolean>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function applyChange(
    favorites: ProductoFavorito[],
    change: CambioFavorito,
): ProductoFavorito[] {
    if (change.event === "DELETE") {
        return favorites.filter((favorite) => favorite.id !== change.favorito.id);
    }

    return [
        ...favorites.filter((favorite) => favorite.id !== change.favorito.id),
        change.favorito,
    ];
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
    const { user, isLoading: isAuthLoading } = useAuth();
    const [favorites, setFavorites] = useState<ProductoFavorito[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        setError(null);
        try {
            setFavorites(await obtenerFavoritos(user.id));
        } catch (loadError: unknown) {
            setError(
                loadError instanceof Error
                    ? loadError.message
                    : "No se pudieron cargar los favoritos.",
            );
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (isAuthLoading) return;
        if (!user) {
            setFavorites([]);
            setError(null);
            setIsLoading(false);
            return;
        }

        let isActive = true;
        let initialLoadComplete = false;
        const bufferedChanges: CambioFavorito[] = [];
        setIsLoading(true);
        setError(null);

        const unsubscribe = subscribeFavoritos(
            user.id,
            (change) => {
                if (!isActive) return;
                if (!initialLoadComplete) {
                    bufferedChanges.push(change);
                    return;
                }
                setFavorites((current) => applyChange(current, change));
            },
            (subscriptionError) => {
                if (isActive) setError(subscriptionError.message);
            },
        );

        obtenerFavoritos(user.id)
            .then((loadedFavorites) => {
                if (!isActive) return;
                setFavorites(loadedFavorites);
                bufferedChanges.forEach((change) => {
                    setFavorites((current) => applyChange(current, change));
                });
                initialLoadComplete = true;
            })
            .catch((loadError: unknown) => {
                if (!isActive) return;
                setError(
                    loadError instanceof Error
                        ? loadError.message
                        : "No se pudieron cargar los favoritos.",
                );
            })
            .finally(() => {
                if (isActive) setIsLoading(false);
            });

        return () => {
            isActive = false;
            unsubscribe();
        };
    }, [isAuthLoading, user]);

    const isFavorite = useCallback(
        (productId: string) => favorites.some((favorite) => favorite.id === productId),
        [favorites],
    );

    const toggleFavorite = useCallback(
        async (favorite: ProductoFavorito) => {
            if (!user) {
                throw new Error("Inicia sesión para guardar productos favoritos.");
            }

            const wasFavorite = isFavorite(favorite.id);
            if (wasFavorite) {
                await eliminarFavorito(favorite.id, user.id);
                setFavorites((current) =>
                    current.filter((item) => item.id !== favorite.id),
                );
            } else {
                await guardarFavorito(favorite, user.id);
                setFavorites((current) => [
                    ...current.filter((item) => item.id !== favorite.id),
                    favorite,
                ]);
            }

            return !wasFavorite;
        },
        [isFavorite, user],
    );

    const value = useMemo(
        () => ({
            favorites,
            isLoading,
            error,
            refresh,
            isFavorite,
            toggleFavorite,
        }),
        [error, favorites, isFavorite, isLoading, refresh, toggleFavorite],
    );

    return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
    const context = useContext(FavoritesContext);
    if (!context) {
        throw new Error("useFavorites debe usarse dentro de FavoritesProvider.");
    }

    return context;
}
