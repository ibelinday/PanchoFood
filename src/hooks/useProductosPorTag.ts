import { useInfiniteQuery } from "@tanstack/react-query";
import { searchProductsByTag } from "../services/productos.service";
import { transformSearchProductsResponse } from "../transformers/search-products.transformer";

export type ProductTagType = "categories" | "brands" | "labels";

export function useProductosPorTag(tagType: ProductTagType | null, tag: string) {
    const pageSize = 20;

    const response = useInfiniteQuery({
        queryKey: ["products", tagType, tag],
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        enabled: tagType === null || !!tag,
        retry: 1,
        initialPageParam: 1,
        queryFn: async ({ pageParam }) => {
            const result = await searchProductsByTag(tagType, tag, pageParam, pageSize);
            return transformSearchProductsResponse(result);
        },
        getNextPageParam: (lastPage, allPages) => {
            const nextPage = lastPage.page + 1;
            const loadedProducts = allPages.reduce(
                (total, page) => total + page.products.length,
                0,
            );

            if (loadedProducts >= lastPage.count) return undefined;
            if (lastPage.page_count > 0 && nextPage > lastPage.page_count) return undefined;

            return nextPage;
        },
    });

    const pages = response.data?.pages ?? [];
    const lastPage = pages[pages.length - 1];

    return {
        ...response,
        data: lastPage
            ? {
                ...lastPage,
                products: pages.flatMap((page) => page.products),
            }
            : undefined,
    };
}
