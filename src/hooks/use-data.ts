import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';

// ============================================
// Types
// ============================================

interface Product {
    id: string;
    name: string;
    description: string;
    image: string;
    originalPrice: number;
    quantityAvailable: number;
    weight: number;
}

interface Auction {
    id: string;
    productId: string;
    minBid: number;
    maxBid: number | null;
    startDate: string;
    endDate: string;
    currentBid: number | null;
    bidCount: number;
    status: string;
    product: Product;
}

interface FlashSale {
    id: string;
    productId: string;
    flashSalePrice: number;
    startDate: string;
    endDate: string;
    limitedQuantity: number;
    sold: number;
    status: string;
    product: Product;
}

interface Order {
    id: string;
    displayId: string;
    status: string;
    totalAmount: number;
    createdAt: string;
}

// ============================================
// Products Hooks
// ============================================

export function useProducts() {
    const { data, error, isLoading, mutate } = useSWR<Product[]>('/api/products');

    return {
        products: data || [],
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

export function useProduct(id: string | null) {
    const { data, error, isLoading, mutate } = useSWR<Product>(
        id ? `/api/products/${id}` : null
    );

    return {
        product: data,
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

// ============================================
// Auctions Hooks
// ============================================

export function useAuctions(limit?: number) {
    const url = limit ? `/api/auctions?limit=${limit}` : '/api/auctions';
    const { data, error, isLoading, mutate } = useSWR<Auction[]>(url);

    return {
        auctions: data || [],
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

export function useAuction(id: string | null) {
    const { data, error, isLoading, mutate } = useSWR<Auction>(
        id ? `/api/auctions/${id}` : null
    );

    return {
        auction: data,
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

// ============================================
// Flash Sales Hooks
// ============================================

export function useFlashSales(options?: { active?: boolean; limit?: number; forCart?: boolean }) {
    const params = new URLSearchParams();
    if (options?.active) params.set('active', 'true');
    if (options?.limit) params.set('limit', options.limit.toString());
    if (options?.forCart) params.set('forCart', 'true');

    const queryString = params.toString();
    const url = queryString ? `/api/flashsales?${queryString}` : '/api/flashsales';

    const { data, error, isLoading, mutate } = useSWR<FlashSale[]>(url);

    return {
        flashSales: data || [],
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

// ============================================
// Orders Hooks
// ============================================

export function useOrders() {
    const { data, error, isLoading, mutate } = useSWR<Order[]>('/api/orders');

    return {
        orders: data || [],
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

export function useOrder(id: string | null) {
    const { data, error, isLoading, mutate } = useSWR<Order>(
        id ? `/api/orders/${id}` : null
    );

    return {
        order: data,
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

// ============================================
// Settings Hooks
// ============================================

export function useSettings() {
    const { data, error, isLoading, mutate } = useSWR('/api/settings');

    return {
        settings: data,
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

export function useTheme() {
    const { data, error, isLoading, mutate } = useSWR('/api/settings/theme');

    return {
        theme: data?.theme || 'light',
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

// ============================================
// Cart Hooks
// ============================================

export function useCart() {
    const { data, error, isLoading, mutate } = useSWR('/api/cart');

    return {
        cart: data,
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

// ============================================
// Notifications Hooks
// ============================================

export function useNotifications() {
    const { data, error, isLoading, mutate } = useSWR('/api/notifications/read');

    return {
        notifications: data || [],
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

// ============================================
// Admin Hooks
// ============================================

export function useAdminVouchers() {
    const { data, error, isLoading, mutate } = useSWR('/api/admin/vouchers');

    return {
        vouchers: data || [],
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}

export function useAdminOrders() {
    const { data, error, isLoading, mutate } = useSWR('/api/admin/orders');

    return {
        orders: data || [],
        isLoading,
        isError: !!error,
        error,
        mutate,
    };
}
