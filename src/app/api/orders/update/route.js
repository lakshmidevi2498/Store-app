import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { id, status } = await req.json();

    const storeUrl = process.env.SHOPIFY_STORE_URL;
    const accessToken = process.env.SHOPIFY_ACCESS_TOKEN;

    if (!storeUrl || !accessToken) {
      return NextResponse.json(
        { success: false, error: "Shopify credentials missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      `${storeUrl}/admin/api/2024-01/orders/${id}.json`,
      {
        method: "PUT",
        headers: {
          "X-Shopify-Access-Token": accessToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          order: {
            id,
            tags: status, // 🔥 Update tags here
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: "Shopify update failed", details: data },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Update error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}