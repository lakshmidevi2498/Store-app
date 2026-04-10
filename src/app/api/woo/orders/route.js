import axios from "axios";

export async function GET() {
  try {
    const response = await axios.get(
      "https://drownweek.s5-tastewp.com/wp-json/wc/v3/orders",
      {
        params: {
          consumer_key: process.env.WOO_KEY,
          consumer_secret: process.env.WOO_SECRET,
        },
      }
    );

    return Response.json(response.data);
  } catch (error) {
    console.error("Woo Error:", error.response?.data || error.message);

    return Response.json(
      { error: "Failed to fetch Woo orders" },
      { status: 500 }
    );
  }
}