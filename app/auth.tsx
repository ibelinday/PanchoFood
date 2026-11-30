import { useAuth } from "@/src/components/AuthProvider";
import { useTheme } from "@/src/components/ThemeProvider";
import { type Href, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

function getReturnRoute(value?: string | string[]) {
    const route = Array.isArray(value) ? value[0] : value;
    if (route === "/(tabs)/favoritos" || (route && /^\/productos\/[\w.-]+$/.test(route))) {
        return route as Href;
    }
    return "/(tabs)/favoritos" as Href;
}

export default function AuthScreen() {
    const { colors } = useTheme();
    const {
        isConfigured,
        isLoading: isAuthLoading,
        error: authError,
        signIn,
        signUp,
        user,
    } = useAuth();
    const params = useLocalSearchParams<{ returnTo?: string | string[] }>();
    const router = useRouter();
    const [isRegistering, setIsRegistering] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const returnRoute = getReturnRoute(params.returnTo);

    const submit = async () => {
        const normalizedEmail = email.trim();
        if (!normalizedEmail || !password) {
            setError("Ingresa tu correo y contraseña.");
            return;
        }
        if (password.length < 6) {
            setError("La contraseña debe tener al menos 6 caracteres.");
            return;
        }

        setIsSubmitting(true);
        setError(null);
        setMessage(null);
        try {
            if (isRegistering) {
                const hasSession = await signUp(normalizedEmail, password);
                if (!hasSession) {
                    setMessage("Revisa tu correo para confirmar la cuenta y luego inicia sesión.");
                    return;
                }
            } else {
                await signIn(normalizedEmail, password);
            }
            router.replace(returnRoute);
        } catch (submitError: unknown) {
            setError(
                submitError instanceof Error
                    ? submitError.message
                    : "No se pudo completar la autenticación. Inténtalo nuevamente.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isAuthLoading) {
        return (
            <View style={[styles.centered, { backgroundColor: colors.fondo }]}>
                <ActivityIndicator size="large" color={colors.principal} />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={[styles.screen, { backgroundColor: colors.fondo }]}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <View style={styles.card}>
                    <Text style={[styles.title, { color: colors.textoPrincipal }]}>
                        {user ? "Sesión iniciada" : isRegistering ? "Crear cuenta" : "Iniciar sesión"}
                    </Text>
                    <Text style={[styles.subtitle, { color: colors.textoPrincipal }]}>
                        {user
                            ? `Conectado como ${user.email ?? "usuario"}.`
                            : "Inicia sesión para guardar y consultar tus productos favoritos."}
                    </Text>
                    {authError && !user ? (
                        <Text style={styles.error}>
                            No se pudo recuperar la sesión: {authError}
                        </Text>
                    ) : null}

                    {!isConfigured ? (
                        <Text style={styles.error}>
                            Falta configurar Supabase. Define EXPO_PUBLIC_SUPABASE_URL y
                            EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY en tu entorno y reinicia Expo.
                        </Text>
                    ) : user ? (
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => router.replace(returnRoute)}
                            style={[styles.button, { backgroundColor: colors.principal }]}
                        >
                            <Text style={styles.buttonText}>Continuar</Text>
                        </Pressable>
                    ) : (
                        <>
                            <TextInput
                                accessibilityLabel="Correo electrónico"
                                autoCapitalize="none"
                                autoComplete="email"
                                keyboardType="email-address"
                                placeholder="Correo electrónico"
                                placeholderTextColor="#777777"
                                value={email}
                                onChangeText={setEmail}
                                style={styles.input}
                            />
                            <TextInput
                                accessibilityLabel="Contraseña"
                                autoCapitalize="none"
                                autoComplete={isRegistering ? "new-password" : "password"}
                                placeholder="Contraseña (mínimo 6 caracteres)"
                                placeholderTextColor="#777777"
                                secureTextEntry
                                value={password}
                                onChangeText={setPassword}
                                style={styles.input}
                            />
                            {error ? <Text style={styles.error}>{error}</Text> : null}
                            {message ? <Text style={styles.message}>{message}</Text> : null}
                            <Pressable
                                accessibilityRole="button"
                                disabled={isSubmitting}
                                onPress={submit}
                                style={[styles.button, { backgroundColor: colors.principal }]}
                            >
                                {isSubmitting ? (
                                    <ActivityIndicator color="#ffffff" />
                                ) : (
                                    <Text style={styles.buttonText}>
                                        {isRegistering ? "Registrarme" : "Iniciar sesión"}
                                    </Text>
                                )}
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                disabled={isSubmitting}
                                onPress={() => {
                                    setIsRegistering((current) => !current);
                                    setError(null);
                                    setMessage(null);
                                }}
                            >
                                <Text style={[styles.link, { color: colors.principal }]}>
                                    {isRegistering
                                        ? "¿Ya tienes cuenta? Inicia sesión"
                                        : "¿No tienes cuenta? Regístrate"}
                                </Text>
                            </Pressable>
                        </>
                    )}
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => router.back()}
                        style={styles.backButton}
                    >
                        <Text style={[styles.link, { color: colors.principal }]}>Volver</Text>
                    </Pressable>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        justifyContent: "center",
    },
    centered: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    content: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 24,
    },
    card: {
        gap: 16,
        padding: 24,
        borderRadius: 20,
        backgroundColor: "#ffffff",
    },
    title: {
        fontSize: 26,
        fontWeight: "700",
        textAlign: "center",
    },
    subtitle: {
        fontSize: 15,
        lineHeight: 22,
        textAlign: "center",
    },
    input: {
        borderWidth: 1,
        borderColor: "#d7d7dc",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        color: "#222222",
    },
    button: {
        minHeight: 48,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 18,
        borderRadius: 10,
    },
    buttonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "700",
    },
    link: {
        fontSize: 15,
        fontWeight: "600",
        textAlign: "center",
    },
    error: {
        color: "#b42318",
        fontSize: 14,
        lineHeight: 20,
        textAlign: "center",
    },
    message: {
        color: "#176b3a",
        fontSize: 14,
        lineHeight: 20,
        textAlign: "center",
    },
    backButton: {
        paddingTop: 4,
    },
});
