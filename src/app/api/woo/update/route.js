import axios from "axios";

export async function POST(req) {
  try {
    const { id, status } = await req.json();

    const response = await axios.put(
      `https://drownweek.s5-tastewp.com/wp-json/wc/v3/orders/${id}`,
      { status },
      {
        params: {
          consumer_key: process.env.WOO_KEY,
          consumer_secret: process.env.WOO_SECRET,
        },
      }
    );

    return Response.json(response.data);
  } catch (error) {
    console.error("Woo Update Error:", error.response?.data || error.message);

    return Response.json(
      { error: "Failed to update Woo order" },
      { status: 500 }
    );
  }
}