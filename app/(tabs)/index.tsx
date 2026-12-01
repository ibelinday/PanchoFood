import { EtiquetaLista } from "@/src/components/EtiquetaLista";
import ListBlock from "@/src/components/ListBlock";
import { MarcasCarousel } from "@/src/components/MarcasCarousel";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Texto from "@/src/components/Texto";
import { categorias } from "@/src/data/categorias";
import { etiquetas } from "@/src/data/etiquetas";
import { marcas } from "@/src/data/marcas";
import { AppRoute, buildRoute, ROUTES } from "@/src/navigation/routes";
import GridCategorias from "@/src/screens/categorias/GridCategorias";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/components/ThemeProvider";
import "react-native-reanimated";

export default function IndexScreen() {
    const router = useRouter();
    const { colors } = useTheme();

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.hero}>

                <View style={styles.brandCopy}>
                    <Text style={[styles.brandTitle, { color: colors.textoPrincipal }]}>
                        Pancho Food
                    </Text>
                    <Text style={[styles.brandSubtitle, { color: colors.principal }]}>
                        The art of conscious discovery.
                    </Text>
                </View>
                {/* queda cargado despues veo si le agrego */}
                {/* <View style={[styles.brandMark, { backgroundColor: colors.principal }]}>
                    <Ionicons name="leaf-outline" size={27} color="#ffffff" />
                </View> */}
            </View>
            <GridCategorias
                title="Categorias"
                items={categorias}
                route={ROUTES.CATEGORIA}
            />
            <MarcasCarousel
                items={marcas}
                onPress={(id) => router.push(buildRoute(ROUTES.MARCA, { nombre: id }))}
            />
            <SeccionEtiquetas
                title="Etiquetas"
                items={etiquetas}
                route={ROUTES.ETIQUETA}
            />
        </ScrollView>
    );
}

type ListItem = {
    id: string;
    nombre: string;
};

type SectionListProps = {
    title: string;
    items: ListItem[];
    route: AppRoute;
};

const SeccionEtiquetas = ({ title, items, route }: SectionListProps) => {
    const router = useRouter();

    return (
        <ListBlock>
            <Texto contenido={title} tipo="titulo" />
            <View style={styles.itemsContainer}>
                {items.map((item) => (
                    <EtiquetaLista
                        key={item.id}
                        nombre={item.nombre}
                        onPress={() => router.push(buildRoute(route, { nombre: item.id }))}
                    />
                ))}
            </View>
        </ListBlock>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "column",
        alignItems: "center",
        gap: 24,
        paddingTop: 24,
        paddingBottom: 60,
        paddingHorizontal: 30,
    },
    hero: {
        width: "100%",
        maxWidth: 420,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingHorizontal: 8,
    },
    brandMark: {
        width: 52,
        height: 52,
        borderRadius: 17,
        alignItems: "center",
        justifyContent: "center",
    },
    brandCopy: {
        gap: 2,
    },
    brandTitle: {
        fontSize: 35,
        fontWeight: "bold",
    },
    brandSubtitle: {
        fontSize: 14,
        fontWeight: "600",
    },
    itemsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },
});