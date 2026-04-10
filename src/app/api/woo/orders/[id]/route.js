import axios from "axios";
import { NextResponse } from "next/server";

export async function GET(req, context) {
  try {
    const params = await context.params; // ✅ important
    const id = params.id;

    const response = await axios.get(
      `https://drownweek.s5-tastewp.com/wp-json/wc/v3/orders/${id}`,
      {
        params: {
          consumer_key: process.env.WOO_KEY,
          consumer_secret: process.env.WOO_SECRET,
        },
      }
    );

    return NextResponse.json(response.data);
  } catch (error) {
    console.error("🔥 Woo Order Error:", error.response?.data || error.message);

    return NextResponse.json(
      { error: "Failed to fetch Woo order" },
      { status: 500 }
    );
  }
}