import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user?.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { productId, orderId, rating, comment } = body;

        if (!productId || !rating) {
            return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
        }

        // Validate rating bounds (1-5 stars)
        const numericRating = Number(rating);
        if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
            return NextResponse.json({ message: "Rating must be between 1 and 5" }, { status: 400 });
        }

        // If orderId is provided, verify the order belongs to this user and contains this product
        if (orderId) {
            const order = await prisma.order.findFirst({
                where: {
                    id: orderId,
                    userId: session.user.id,
                    orderItems: {
                        some: {
                            productId: productId
                        }
                    }
                }
            });

            if (!order) {
                return NextResponse.json({ message: "Order not found or product not in this order" }, { status: 404 });
            }

            // Check if user already reviewed this product for this specific order
            const existingReview = await prisma.review.findFirst({
                where: {
                    userId: session.user.id,
                    productId,
                    orderId,
                },
            });

            if (existingReview) {
                return NextResponse.json({ message: "Anda sudah memberikan ulasan untuk produk ini di pesanan ini" }, { status: 409 });
            }
        } else {
            // Legacy behavior: check if user already reviewed this product (for any order)
            // This maintains backward compatibility if orderId is not provided
            const existingReview = await prisma.review.findFirst({
                where: {
                    userId: session.user.id,
                    productId,
                    orderId: null, // Only check reviews without orderId
                },
            });

            if (existingReview) {
                return NextResponse.json({ message: "Anda sudah memberikan ulasan untuk produk ini" }, { status: 409 });
            }
        }

        // Sanitize comment (basic XSS prevention)
        const sanitizedComment = comment
            ? comment.replace(/</g, '&lt;').replace(/>/g, '&gt;').substring(0, 1000)
            : null;

        // Create review
        const review = await prisma.review.create({
            data: {
                userId: session.user.id,
                productId,
                orderId: orderId || null,
                rating: Math.round(numericRating),
                comment: sanitizedComment,
            },
        });

        return NextResponse.json({ message: "Ulasan berhasil dikirim", review });
    } catch (error) {
        console.error("Error submitting review:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
