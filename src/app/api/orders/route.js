import { NextResponse } from 'next/server';

export async function GET() {
  const storeUrl = process.env.SHOPIFY_STORE_URL;
  const accessToken = process.env.SHOPIFY_ACCESS_TOKEN;

  if (!storeUrl || !accessToken) {
    return NextResponse.json(
      { error: 'Shopify credentials are not configured' },
      { status: 500 }
    );
  }

  // Shopify Admin API URL for orders
  // Using 2024-01 version as a stable version
  const url = `${storeUrl}/admin/api/2024-01/orders.json?status=any`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': accessToken,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: 'Failed to fetch orders from Shopify', details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data.orders);
  } catch (error) {
    console.error('Error fetching Shopify orders:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
