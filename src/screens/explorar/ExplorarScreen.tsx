import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import Camara from "@/src/components/Camara";
import Producto from "@/src/components/Producto";
import { useTheme } from "@/src/components/ThemeProvider";
import { categorias } from "@/src/data/categorias";
import { etiquetas } from "@/src/data/etiquetas";
import { marcas } from "@/src/data/marcas";
import { useProductosPorTag, ProductTagType } from "@/src/hooks/useProductosPorTag";
import { fetchProductByCode } from "@/src/services/productos.service";
import { ROUTES, buildRoute } from "@/src/navigation/routes";
import { useRouter } from "expo-router";
import { transformCategoriaNombre } from "@/src/transformers/categoria-nombre.transformer";

type FilterOption = {
    id: string;
    nombre: string;
};

type FilterType = ProductTagType | "none";

const filterTypes: { id: FilterType; nombre: string }[] = [
    { id: "none", nombre: "Sin filtro" },
    { id: "categories", nombre: "Categorías" },
    { id: "brands", nombre: "Marcas" },
    { id: "labels", nombre: "Etiquetas" },
];

const optionsByType: Record<ProductTagType, FilterOption[]> = {
    categories: categorias,
    brands: marcas,
    labels: etiquetas,
};

export default function ExplorarScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const [filterType, setFilterType] = useState<FilterType>("categories");
    const [tag, setTag] = useState(categorias[0]?.id ?? "");
    const [openSelector, setOpenSelector] = useState<"type" | "option" | null>(null);
    const [scannerVisible, setScannerVisible] = useState(false);
    const [barcode, setBarcode] = useState("");
    const [isSearchingCode, setIsSearchingCode] = useState(false);
    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useProductosPorTag(filterType === "none" ? null : filterType, tag);
    const selectedType = filterTypes.find((item) => item.id === filterType);
    const selectedOption = filterType === "none"
        ? undefined
        : optionsByType[filterType].find((item) => item.id === tag);

    const selectType = (type: FilterType) => {
        setFilterType(type);
        setTag(type === "none" ? "" : optionsByType[type][0]?.id ?? "");
        setOpenSelector(null);
    };

    const searchByBarcode = async (value: string) => {
        const code = value.trim();
        if (!code || isSearchingCode) return;

        setBarcode(code);
        setScannerVisible(false);
        setIsSearchingCode(true);
        try {
            const product = await fetchProductByCode(code);
            if (!product) {
                Alert.alert("Producto no encontrado", "No se encontró un producto con ese código.");
                return;
            }

            const productId = (product._id || product.id || code).toString();
            router.push(buildRoute(ROUTES.PRODUCTO, { id: productId }));
        } catch (searchError: unknown) {
            Alert.alert(
                "No se pudo buscar el producto",
                searchError instanceof Error ? searchError.message : "Inténtalo nuevamente.",
            );
        } finally {
            setIsSearchingCode(false);
        }
    };

    const products = data?.products ?? [];
    const loadMore = () => {
        if (hasNextPage && !isFetchingNextPage) {
            void fetchNextPage();
        }
    };

    return (
        <View style={[styles.screen, { backgroundColor: colors.fondo }]}>
            <View style={styles.pageHeader}>
                <Text style={[styles.pageTitle, { color: colors.textoPrincipal }]}>Explorar</Text>
                <Text style={[styles.pageSubtitle, { color: colors.textoPrincipal }]}>
                    Busca por código o explora productos
                </Text>
            </View>

            <View style={styles.barcodeRow}>
                <TextInput
                    accessibilityLabel="Código de barras"
                    value={barcode}
                    onChangeText={setBarcode}
                    onSubmitEditing={() => void searchByBarcode(barcode)}
                    placeholder="Código de barras"
                    placeholderTextColor="#777"
                    returnKeyType="search"
                    style={[
                        styles.barcodeInput,
                        { color: colors.textoPrincipal, backgroundColor: colors.fondo },
                    ]}
                />
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Buscar por código"
                    disabled={isSearchingCode}
                    onPress={() => void searchByBarcode(barcode)}
                    style={[styles.iconButton, { backgroundColor: colors.principal }]}
                >
                    {isSearchingCode ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Feather name="search" size={20} color="#fff" />
                    )}
                </Pressable>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Escanear código de barras"
                    onPress={() => setScannerVisible(true)}
                    style={[styles.iconButton, { backgroundColor: colors.principal }]}
                >
                    <MaterialCommunityIcons name="barcode-scan" size={24} color="#fff" />
                </Pressable>
            </View>

            <View style={styles.selectors}>
                <SelectorButton
                    label="Buscar por"
                    value={selectedType?.nombre ?? "Categorías"}
                    onPress={() => setOpenSelector("type")}
                    colors={colors}
                />
                <SelectorButton
                    label={filterType === "none"
                        ? "Filtro"
                        : selectedType?.nombre === "Categorías"
                            ? "Categoría"
                            : selectedType?.nombre.slice(0, -1) ?? "Opción"}
                    value={filterType === "none"
                        ? "Todos los productos"
                        : selectedOption
                            ? transformCategoriaNombre(selectedOption.nombre)
                            : "Seleccionar"}
                    onPress={() => {
                        if (filterType !== "none") setOpenSelector("option");
                    }}
                    colors={colors}
                />
            </View>

            <View style={styles.resultsHeader}>
                <Text style={[styles.resultsTitle, { color: colors.textoPrincipal }]}>
                    {selectedOption ? transformCategoriaNombre(selectedOption.nombre) : "Productos"}
                </Text>
                <Text style={[styles.resultsCount, { color: colors.textoPrincipal }]}>
                    {data?.count ?? 0}
                </Text>
            </View>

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
                    data={products}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <Producto
                            id={item.id}
                            nombre={item.name || item.product_name || "Producto sin nombre"}
                            marca={item.brands}
                            image_url={item.image_url}
                        />
                    )}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.4}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <Text style={[styles.message, { color: colors.textoPrincipal }]}>
                            No se encontraron productos para este filtro.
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

            <Camara
                visible={scannerVisible}
                onClose={() => setScannerVisible(false)}
                onScanned={(code) => void searchByBarcode(code)}
            />

            <Modal
                visible={openSelector !== null}
                transparent
                animationType="fade"
                onRequestClose={() => setOpenSelector(null)}
            >
                <Pressable style={styles.modalBackdrop} onPress={() => setOpenSelector(null)}>
                    <View style={[styles.modalCard, { backgroundColor: colors.fondo }]}>
                        <Text style={[styles.modalTitle, { color: colors.textoPrincipal }]}>
                            {openSelector === "type" ? "Tipo de búsqueda" : "Seleccionar filtro"}
                        </Text>
                        <ScrollView style={styles.optionList}>
                            {(openSelector === "type"
                                ? filterTypes
                                : filterType === "none"
                                    ? []
                                    : optionsByType[filterType]
                            ).map((option) => (
                                <Pressable
                                    key={option.id}
                                    accessibilityRole="button"
                                    onPress={() => {
                                        if (openSelector === "type") {
                                            selectType(option.id as FilterType);
                                        } else {
                                            setTag(option.id);
                                            setOpenSelector(null);
                                        }
                                    }}
                                    style={[
                                        styles.option,
                                        { borderBottomColor: colors.principal + "30" },
                                    ]}
                                >
                                    <Text style={[styles.optionText, { color: colors.textoPrincipal }]}>
                                        {openSelector === "type"
                                            ? option.nombre
                                            : transformCategoriaNombre(option.nombre)}
                                    </Text>
                                    {(openSelector === "type"
                                        ? option.id === filterType
                                        : option.id === tag) && (
                                            <Feather name="check" size={18} color={colors.principal} />
                                        )}
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
}

function SelectorButton({
    label,
    value,
    onPress,
    colors,
}: {
    label: string;
    value: string;
    onPress: () => void;
    colors: { principal: string; textoPrincipal: string; fondo: string };
}) {
    return (
        <Pressable
            accessibilityRole="button"
            onPress={onPress}
            style={[styles.selectorButton, { borderColor: colors.principal + "55" }]}
        >
            <Text style={[styles.selectorLabel, { color: colors.textoPrincipal }]}>{label}</Text>
            <View style={styles.selectorValueRow}>
                <Text
                    numberOfLines={1}
                    style={[styles.selectorValue, { color: colors.textoPrincipal }]}
                >
                    {value}
                </Text>
                <Feather name="chevron-down" size={18} color={colors.principal} />
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        paddingTop: 16,
    },
    pageHeader: {
        paddingHorizontal: 18,
        marginBottom: 8,
    },
    pageTitle: {
        fontSize: 26,
        fontWeight: "700",
    },
    pageSubtitle: {
        marginTop: 2,
        fontSize: 14,
    },
    barcodeRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 16,
    },
    barcodeInput: {
        flex: 1,
        minHeight: 46,
        borderWidth: 1,
        borderColor: "#dedee3",
        borderRadius: 12,
        paddingHorizontal: 12,
        fontSize: 15,
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    selectors: {
        flexDirection: "row",
        gap: 10,
        paddingHorizontal: 16,
        marginTop: 12,
    },
    selectorButton: {
        flex: 1,
        minWidth: 0,
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderWidth: 1,
        borderRadius: 12,
    },
    selectorLabel: {
        fontSize: 11,
        opacity: 0.7,
    },
    selectorValueRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 4,
        marginTop: 3,
    },
    selectorValue: {
        flex: 1,
        fontSize: 14,
        fontWeight: "600",
    },
    resultsHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 18,
        paddingTop: 16,
        paddingBottom: 6,
    },
    resultsTitle: {
        flex: 1,
        fontSize: 18,
        fontWeight: "700",
    },
    resultsCount: {
        fontSize: 14,
        opacity: 0.7,
    },
    listContent: {
        paddingTop: 4,
        paddingBottom: 60,
    },
    messageContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        gap: 10,
    },
    message: {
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
    footer: {
        paddingVertical: 16,
    },
    modalBackdrop: {
        flex: 1,
        justifyContent: "center",
        padding: 24,
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    modalCard: {
        maxHeight: "75%",
        borderRadius: 18,
        padding: 18,
    },
    modalTitle: {
        marginBottom: 10,
        fontSize: 18,
        fontWeight: "700",
    },
    optionList: {
        flexGrow: 0,
    },
    option: {
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    optionText: {
        fontSize: 15,
    },
});