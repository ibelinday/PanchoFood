import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/src/services/supabase";

export type ProductoFavorito = {
    id: string;
    nombre: string;
};

const FAVORITOS_KEY = "productosFavoritos";
const LEGACY_OWNER_KEY = `${FAVORITOS_KEY}:legacyOwner`;

const getRemoteInitializedKey = (userId: string) =>
    `${FAVORITOS_KEY}:user:${encodeURIComponent(userId)}:remoteInitialized`;

export type CambioFavorito = {
    event: "INSERT" | "UPDATE" | "DELETE";
    favorito: ProductoFavorito;
};

function getSupabaseClient() {
    if (!supabase) {
        throw new Error("Supabase no está configurado. No se pueden sincronizar los favoritos.");
    }

    return supabase;
}

function parseFavoriteRows(rows: Array<{ product_id: string; product_name: string }>) {
    return rows.map((row) => ({ id: row.product_id, nombre: row.product_name }));
}

const getUserFavoritesKey = (userId: string) =>
    `${FAVORITOS_KEY}:user:${encodeURIComponent(userId)}`;

const getUserMigrationKey = (userId: string) =>
    `${getUserFavoritesKey(userId)}:initialized`;

const initializeUserFavorites = async (userId: string) => {
    if (!userId) {
        throw new Error("Se requiere una sesión para acceder a los favoritos.");
    }

    const userKey = getUserFavoritesKey(userId);
    const migrationKey = getUserMigrationKey(userId);
    if ((await AsyncStorage.getItem(migrationKey)) === "true") return userKey;

    const legacyOwner = await AsyncStorage.getItem(LEGACY_OWNER_KEY);
    if (legacyOwner === null) {
        const legacyFavorites = await AsyncStorage.getItem(FAVORITOS_KEY);
        if (legacyFavorites !== null) {
            await AsyncStorage.setItem(LEGACY_OWNER_KEY, userId);
            if ((await AsyncStorage.getItem(userKey)) === null) {
                await AsyncStorage.setItem(userKey, legacyFavorites);
            }
            await AsyncStorage.removeItem(FAVORITOS_KEY);
        }
    } else if (legacyOwner === userId) {
        const legacyFavorites = await AsyncStorage.getItem(FAVORITOS_KEY);
        if (
            legacyFavorites !== null &&
            (await AsyncStorage.getItem(userKey)) === null
        ) {
            await AsyncStorage.setItem(userKey, legacyFavorites);
            await AsyncStorage.removeItem(FAVORITOS_KEY);
        }
    }

    await AsyncStorage.setItem(migrationKey, "true");
    return userKey;
};

export const guardarFavorito = async (
    producto: ProductoFavorito,
    userId: string,
) => {
    const userKey = await initializeUserFavorites(userId);
    const client = getSupabaseClient();
    const { error } = await client.from("product_favorites").upsert(
        {
            user_id: userId,
            product_id: producto.id,
            product_name: producto.nombre,
        },
        { onConflict: "user_id,product_id" },
    );
    if (error) throw error;

    const favoritos = (await getLocalFavorites(userKey)).filter(
        (favorito) => favorito.id !== producto.id,
    );
    favoritos.push(producto);
    await AsyncStorage.setItem(userKey, JSON.stringify(favoritos));
    return true;
};

export const eliminarFavorito = async (productoId: string, userId: string) => {
    const userKey = await initializeUserFavorites(userId);
    const { error } = await getSupabaseClient()
        .from("product_favorites")
        .delete()
        .eq("user_id", userId)
        .eq("product_id", productoId);
    if (error) throw error;

    let favoritos = await getLocalFavorites(userKey);
    favoritos = favoritos.filter((favorito) => favorito.id !== productoId);
    await AsyncStorage.setItem(userKey, JSON.stringify(favoritos));
    return true;
};

export const obtenerFavoritos = async (userId: string): Promise<ProductoFavorito[]> => {
    const userKey = await initializeUserFavorites(userId);
    const client = getSupabaseClient();
    const remoteInitializedKey = getRemoteInitializedKey(userId);

    if ((await AsyncStorage.getItem(remoteInitializedKey)) !== "true") {
        const localFavorites = await getLocalFavorites(userKey);
        if (localFavorites.length > 0) {
            const { error: importError } = await client.from("product_favorites").upsert(
                localFavorites.map((favorito) => ({
                    user_id: userId,
                    product_id: favorito.id,
                    product_name: favorito.nombre,
                })),
                { onConflict: "user_id,product_id" },
            );
            if (importError) throw importError;
        }
    }

    const { data, error } = await client
        .from("product_favorites")
        .select("product_id, product_name")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
    if (error) throw error;

    await AsyncStorage.setItem(remoteInitializedKey, "true");
    const favoritos = parseFavoriteRows(data);
    await AsyncStorage.setItem(userKey, JSON.stringify(favoritos));
    return favoritos;
};

export const obtenerFavorito = async (
    productoId: string,
    userId: string,
): Promise<ProductoFavorito | null> => {
    await initializeUserFavorites(userId);
    const client = getSupabaseClient();
    if ((await AsyncStorage.getItem(getRemoteInitializedKey(userId))) !== "true") {
        await obtenerFavoritos(userId);
    }

    const { data, error } = await client
        .from("product_favorites")
        .select("product_id, product_name")
        .eq("user_id", userId)
        .eq("product_id", productoId)
        .maybeSingle();
    if (error) throw error;
    return data ? { id: data.product_id, nombre: data.product_name } : null;
};

async function getLocalFavorites(userKey: string): Promise<ProductoFavorito[]> {
    const favorites = await AsyncStorage.getItem(userKey);
    return favorites ? JSON.parse(favorites) as ProductoFavorito[] : [];
}

export function subscribeFavoritos(
    userId: string,
    onChange: (change: CambioFavorito) => void,
    onError: (error: Error) => void,
) {
    const client = getSupabaseClient();
    const channel = client
        .channel(`product-favorites:${userId}`)
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "product_favorites",
                filter: `user_id=eq.${userId}`,
            },
            (payload) => {
                const row = payload.eventType === "DELETE" ? payload.old : payload.new;
                const favorite = {
                    id: String(row.product_id ?? ""),
                    nombre: String(row.product_name ?? ""),
                };
                if (!favorite.id) return;

                onChange({
                    event: payload.eventType as CambioFavorito["event"],
                    favorito: favorite,
                });
            },
        )
        .subscribe((status, error) => {
            if ((status === "CHANNEL_ERROR" || status === "TIMED_OUT") && error) {
                onError(error);
            } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
                onError(new Error("Se perdió la conexión en tiempo real de los favoritos."));
            }
        });

    return () => {
        void client.removeChannel(channel);
    };
}