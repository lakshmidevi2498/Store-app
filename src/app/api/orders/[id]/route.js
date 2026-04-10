import { NextResponse } from "next/server";

export async function GET(req, context) {
  try {
    const params = await context.params; // ✅ FIX
    const id = params.id;

    if (!id) {
      return NextResponse.json(
        { error: "Missing order ID" },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${process.env.SHOPIFY_STORE_URL}/admin/api/2024-01/orders/${id}.json`,
      {
        headers: {
          "X-Shopify-Access-Token": process.env.SHOPIFY_ACCESS_TOKEN,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch Shopify order");
    }

    const data = await response.json();

    return NextResponse.json(data.order);
  } catch (error) {
    console.error("🔥 Shopify Order Error:", error);

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}