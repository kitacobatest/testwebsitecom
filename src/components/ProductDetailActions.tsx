'use client';

import { useState, useTransition } from 'react';
import { Minus, Plus, ShoppingCart, Loader2 } from 'lucide-react';
import { addToCartAction } from '@/actions/cartActions';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface ProductDetailActionsProps {
    productId: string;
    productName: string;
    price: number;
    maxQuantity: number;
    isAuthenticated: boolean;
}

export default function ProductDetailActions({
    productId,
    productName,
    price,
    maxQuantity,
    isAuthenticated
}: ProductDetailActionsProps) {
    const [quantity, setQuantity] = useState(1);
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    const { data: session } = useSession(); // Double check auth status client-side

    const handleIncrement = () => {
        if (quantity < maxQuantity) setQuantity(q => q + 1);
    };

    const handleDecrement = () => {
        if (quantity > 1) setQuantity(q => q - 1);
    };

    const handleAddToCart = () => {
        if (!isAuthenticated && !session) {
            router.push(`/signin?callbackUrl=/products/${productId}`);
            return;
        }

        setError(null);
        startTransition(async () => {
            try {
                await addToCartAction(productId, quantity, price);
                router.refresh(); // Update cart count in header if server component
                // Typically you'd show a toast here. For now using basic alert or similar if no toast lib context
                // But since we want "modern", maybe we rely on the button state to show success briefly?
                // Let's toggle a success state
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to add to cart');
            }
        });
    };

    return (
        <div className="flex flex-col gap-4">
            {error && <div className="alert alert-error text-sm py-2 rounded-lg">{error}</div>}

            <div className="flex items-center gap-4">
                <span className="font-semibold text-base-content/70">Quantity</span>
                <div className="flex items-center border border-base-300 rounded-lg overflow-hidden bg-base-100">
                    <button
                        onClick={handleDecrement}
                        disabled={quantity <= 1 || isPending}
                        className="p-3 hover:bg-base-200 disabled:opacity-50 transition-colors"
                        aria-label="Decrease quantity"
                    >
                        <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <button
                        onClick={handleIncrement}
                        disabled={quantity >= maxQuantity || isPending}
                        className="p-3 hover:bg-base-200 disabled:opacity-50 transition-colors"
                        aria-label="Increase quantity"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
                <span className="text-sm text-base-content/60">
                    ({maxQuantity} available)
                </span>
            </div>

            <div className="flex gap-3 mt-2">
                <button
                    onClick={handleAddToCart}
                    disabled={isPending || maxQuantity === 0}
                    className="btn btn-primary flex-1 gap-2 text-lg font-bold shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all transform hover:-translate-y-0.5"
                >
                    {isPending ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <ShoppingCart className="w-5 h-5" />
                    )}
                    {maxQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
}
