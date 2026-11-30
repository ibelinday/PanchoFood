import { Margenes } from "@/src/components/Margenes";
import { AuthProvider } from "@/src/components/AuthProvider";
import { FavoritesProvider } from "@/src/components/FavoritesProvider";
import { ThemeProvider } from "@/src/components/ThemeProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";


const queryClient = new QueryClient();

export default function RootLayout() {

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <AuthProvider>
                    <FavoritesProvider>
                        <Margenes>
                            <Stack>
                                <Stack.Screen
                                    name="(tabs)"
                                    options={{
                                        headerShown: false,
                                    }}
                                />
                                <Stack.Screen
                                    name="productos/[id]"
                                    options={{
                                        headerShown: true,
                                        title: "",
                                    }}
                                />
                                <Stack.Screen
                                    name="auth"
                                    options={{
                                        headerShown: false,
                                    }}
                                />
                            </Stack>
                        </Margenes>
                    </FavoritesProvider>
                </AuthProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}
