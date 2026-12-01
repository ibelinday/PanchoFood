import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from "react-native";
import BackButton from "@/src/components/BackButton";
import Buscador from "@/src/components/Buscador";
import Camara from "@/src/components/Camara";
import Producto from "@/src/components/Producto";
import Texto from "@/src/components/Texto";
import { useProductosPorTag, ProductTagType } from "@/src/hooks/useProductosPorTag";
import { useTheme } from "@/src/components/ThemeProvider";
import { fetchProductByCode } from "@/src/services/productos.service";
import { ROUTES, buildRoute } from "@/src/navigation/routes";
import { transformCategoriaNombre } from "@/src/transformers/categoria-nombre.transformer";

type Props = {
    tagType: Exclude<ProductTagType, "categories">;
};

export default function ProductosPorTagScreen({ tagType }: Props) {
    const { colors } = useTheme();
    const router = useRouter();
    const { nombre } = useLocalSearchParams<{ nombre?: string | string[] }>();
    const tag = Array.isArray(nombre) ? nombre[0] ?? "" : nombre ?? "";
    const title = transformCategoriaNombre(tag);
    const {
        data: productsResponse,
        isLoading,
        isError,
        error,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useProductosPorTag(tagType, tag);
    const [search, setSearch] = useState("");
    const [scannerVisible, setScannerVisible] = useState(false);

    const products = productsResponse?.products ?? [];
    const filteredProducts = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return products;

        return products.filter((product) =>
            `${product.name ?? ""} ${product.brands ?? ""} ${product.code ?? ""}`
                .toLowerCase()
                .includes(query),
        );
    }, [products, search]);

    const handleBarcodeScanned = async (code: string) => {
        setScannerVisible(false);
        const product = await fetchProductByCode(code);
        if (product) {
            const productId = (product._id || product.id || code).toString();
            router.push(buildRoute(ROUTES.PRODUCTO, { id: productId }));
            return;
        }

        setSearch(code);
    };

    const handleLoadMore = () => {
        if (hasNextPage && !isFetchingNextPage) {
            void fetchNextPage();
        }
    };

    return (
        <View style={[styles.screen, { backgroundColor: colors.fondo }]}>
            <Stack.Screen
                options={{
                    title,
                    headerShown: false,
                }}
            />
            <View style={styles.header}>
                <StatusBar barStyle="light-content" />
                <BackButton color={colors.principal} />
                <View style={styles.headerTitle}>
                    <Text
                        style={[styles.title, { color: colors.textoPrincipal }]}
                        numberOfLines={1}
                    >
                        {title}
                    </Text>
                    <Text style={[styles.subtitle, { color: colors.textoPrincipal }]}>
                        {tagType === "brands" ? "Productos de esta marca" : "Productos con esta etiqueta"}
                    </Text>
                </View>
            </View>

            <View style={styles.searchSection}>
                <Texto
                    contenido={`Productos encontrados ${filteredProducts.length}`}
                    tipo="cuerpo"
                    style={{ color: colors.textoPrincipal }}
                />
                <Buscador
                    placeholder="Buscar alimentos o recetas..."
                    value={search}
                    onChangeText={setSearch}
                    onCameraPress={() => setScannerVisible(true)}
                />
            </View>
            <Camara
                visible={scannerVisible}
                onClose={() => setScannerVisible(false)}
                onScanned={handleBarcodeScanned}
            />

            {isLoading ? (
                <View style={styles.messageContainer}>
                    <ActivityIndicator size="large" color={colors.principal} />
                    <Text style={[styles.message, { color: colors.textoPrincipal }]}>
                        Cargando productos...
                    </Text>
                </View>
            ) : isError ? (
                <View style={styles.messageContainer}>
                    <Text style={[styles.message, { color: colors.textoPrincipal }]}>
                        No se pudieron cargar los productos.
                    </Text>
                    <Text style={styles.error}>
                        {error instanceof Error ? error.message : "Inténtalo nuevamente."}
                    </Text>
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => void refetch()}
                        style={[styles.retryButton, { backgroundColor: colors.principal }]}
                    >
                        <Text style={styles.retryText}>Reintentar</Text>
                    </Pressable>
                </View>
            ) : (
                <FlatList
                    data={filteredProducts}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <Producto
                            id={item.id}
                            nombre={item.name || item.product_name || "Producto sin nombre"}
                            marca={item.brands}
                            image_url={item.image_url}
                        />
                    )}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.4}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <Text style={[styles.message, { color: colors.textoPrincipal }]}>
                            No se encontraron productos para {title}.
                        </Text>
                    }
                    ListFooterComponent={
                        isFetchingNextPage ? (
                            <ActivityIndicator
                                style={styles.footer}
                                size="small"
                                color={colors.principal}
                            />
                        ) : null
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        paddingTop: 8,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 8,
        paddingBottom: 8,
    },
    headerTitle: {
        flex: 1,
        marginLeft: 8,
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
    },
    subtitle: {
        fontSize: 13,
        opacity: 0.75,
    },
    searchSection: {
        paddingHorizontal: 18,
    },
    messageContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        gap: 12,
    },
    message: {
        paddingHorizontal: 24,
        paddingVertical: 20,
        fontSize: 16,
        textAlign: "center",
    },
    error: {
        color: "#b00020",
        textAlign: "center",
    },
    retryButton: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 10,
    },
    retryText: {
        color: "#fff",
        fontWeight: "700",
    },
    listContent: {
        paddingTop: 4,
        paddingBottom: 60,
    },
    footer: {
        paddingVertical: 16,
    },
});
