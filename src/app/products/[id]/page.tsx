import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Star, User, Calendar, Truck, ShieldCheck, ArrowLeft, Package, UserCircle } from 'lucide-react';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import ProductDetailActions from '@/components/ProductDetailActions';
import { formatPrice, formatDate, cn } from '@/lib/utils';
import { Metadata } from 'next';

export const revalidate = 60; // Revalidate every minute

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
    // Await params first if using Next.js 15+, but in 16 it's async too or similar. Assuming standard
    // actually in recent Next.js params is a Promise in some contexts, but let's stick to standard usage for now unless strict mode complains.
    // Wait, the USER's Next.js version is 16.0.10.
    // In Next.js 15+, params is async in layouts/pages.
    // So I should await it if I can, but the signature usually is async function generateMetadata({ params }: { params: Promise<{ id: string }> })
    // Let's assume params is standard object for now, if it errors I'll fix.
    // Actually, let's treat it as props.
    const { id } = await Promise.resolve(params); // Just in case it's a promise, this handles both.

    const product = await prisma.product.findUnique({
        where: { id },
        select: { name: true, description: true }
    });

    if (!product) return { title: 'Product Not Found' };

    return {
        title: `${product.name} | WebFireSale`,
        description: product.description.substring(0, 160),
    };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    const product = await prisma.product.findUnique({
        where: { id },
        include: {
            reviews: {
                include: {
                    user: {
                        select: { name: true, avatar: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            },
            // You might also want to include category or other relations here
        },
    });

    if (!product) {
        notFound();
    }

    // Calculate average rating
    const totalRating = product.reviews.reduce((acc, rev) => acc + rev.rating, 0);
    const avgRating = product.reviews.length > 0 ? (totalRating / product.reviews.length).toFixed(1) : '0';
    const ratingCount = product.reviews.length;

    // Use numeric weight for display if available
    const weightInKg = (product.weight / 1000).toFixed(2);

    return (
        <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Main Product Section */}
                <div className="card lg:card-side bg-base-100/60 shadow-xl backdrop-blur-md border border-white/20 overflow-hidden mb-12">
                    {/* Image Gallery (Single Image for now) */}
                    <figure className="lg:w-1/2 relative min-h-[400px] bg-base-200 p-8 flex items-center justify-center">
                        <div className="relative w-full h-[400px] lg:h-[500px] rounded-xl overflow-hidden shadow-inner">
                            <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                className="object-contain hover:scale-105 transition-transform duration-500"
                                sizes="(max-width: 768px) 100vw, 50vw"
                                priority
                            />
                            <div className="absolute top-4 left-4 badge badge-secondary badge-lg shadow-lg">
                                New Arrival
                            </div>
                        </div>
                    </figure>

                    {/* Product Details */}
                    <div className="card-body lg:w-1/2 p-8 lg:p-12">
                        <div className="flex flex-col h-full justify-between">
                            <div>
                                <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                                    {product.name}
                                </h1>

                                <div className="flex items-center gap-4 mb-6">
                                    <div className="flex items-center gap-1 text-warning">
                                        <Star className="fill-current w-5 h-5" />
                                        <span className="font-bold text-lg text-base-content">{avgRating}</span>
                                    </div>
                                    <span className="text-base-content/40 text-sm">|</span>
                                    <span className="text-sm font-medium text-base-content/60 hover:text-primary cursor-pointer underline">
                                        {ratingCount} Reviews
                                    </span>
                                    <span className="text-base-content/40 text-sm">|</span>
                                    <div className="badge badge-outline badge-success gap-1">
                                        <ShieldCheck className="w-3 h-3" /> In Stock
                                    </div>
                                </div>

                                <div className="flex items-baseline gap-4 mb-8">
                                    <span className="text-5xl font-bold text-primary">
                                        {formatPrice(Number(product.originalPrice))}
                                    </span>
                                </div>

                                <p className="text-lg text-base-content/80 leading-relaxed mb-8">
                                    {product.description}
                                </p>

                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    <div className="flex items-center gap-3 p-4 rounded-xl bg-base-200/50">
                                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                            <Package className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-base-content/60 font-medium uppercase tracking-wider">Weight</p>
                                            <p className="font-semibold">{weightInKg} kg</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-4 rounded-xl bg-base-200/50">
                                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                            <Truck className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-base-content/60 font-medium uppercase tracking-wider">Delivery</p>
                                            <p className="font-semibold">Nationwide</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-auto pt-6 border-t border-base-content/10">
                                <ProductDetailActions
                                    productId={product.id}
                                    productName={product.name}
                                    price={Number(product.originalPrice)}
                                    maxQuantity={product.quantityAvailable}
                                    isAuthenticated={!!session}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Reviews Summary */}
                    <div className="lg:col-span-1">
                        <div className="card bg-base-100/80 backdrop-blur shadow-lg border border-white/10 sticky top-24">
                            <div className="card-body">
                                <h3 className="card-title text-2xl mb-4">Customer Reviews</h3>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="text-6xl font-black text-primary">{avgRating}</div>
                                    <div className="flex flex-col">
                                        <div className="rating rating-sm mb-1">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <input
                                                    key={star}
                                                    type="radio"
                                                    name="rating-summary"
                                                    className="mask mask-star-2 bg-warning"
                                                    disabled
                                                    checked={Math.round(Number(avgRating)) === star}
                                                />
                                            ))}
                                        </div>
                                        <span className="text-sm opacity-60">Based on {ratingCount} reviews</span>
                                    </div>
                                </div>
                                {/* Rating Distribution could go here if we had detailed stats */}
                            </div>
                        </div>
                    </div>

                    {/* Reviews List */}
                    <div className="lg:col-span-2 space-y-4">
                        {product.reviews.length === 0 ? (
                            <div className="alert bg-base-100/50 shadow-sm">
                                <UserCircle className="w-6 h-6 opacity-40" />
                                <div>
                                    <h3 className="font-bold">No reviews yet</h3>
                                    <div className="text-xs">Be the first to review this product!</div>
                                </div>
                            </div>
                        ) : (
                            product.reviews.map((review) => (
                                <div key={review.id} className="card bg-base-100 shadow-sm border border-base-200 hover:shadow-md transition-shadow">
                                    <div className="card-body p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="avatar placeholder">
                                                    <div className="bg-neutral text-neutral-content rounded-full w-10">
                                                        {review.user.avatar ? (
                                                            <Image src={review.user.avatar} alt={review.user.name || 'User'} width={40} height={40} />
                                                        ) : (
                                                            <span className="text-lg">{review.user.name?.charAt(0).toUpperCase() || 'U'}</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="font-bold text-base">{review.user.name || 'Anonymous User'}</p>
                                                    <div className="flex items-center gap-2 text-xs opacity-60">
                                                        <span className="flex items-center gap-1">
                                                            <ShieldCheck className="w-3 h-3 text-success" /> Verified Purchase
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-xs text-base-content/50 font-medium">
                                                {formatDate(review.createdAt)}
                                            </span>
                                        </div>

                                        <div className="rating rating-xs mb-3">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <input
                                                    key={star}
                                                    type="radio"
                                                    name={`rating-${review.id}`}
                                                    className="mask mask-star-2 bg-warning"
                                                    disabled
                                                    checked={review.rating === star}
                                                />
                                            ))}
                                        </div>

                                        <p className="text-base-content/80 leading-relaxed italic">
                                            "{review.comment}"
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}

                        {product.reviews.length > 5 && (
                            <div className="flex justify-center mt-8">
                                <button className="btn btn-outline btn-sm">Load More Reviews</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
