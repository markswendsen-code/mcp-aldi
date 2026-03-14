#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "mcp-aldi", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "search_products",
      description: "Search for products in the Aldi grocery catalog by keyword, category, or dietary filter.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Search term (e.g. 'organic milk', 'pasta', 'gluten-free')",
          },
          category: {
            type: "string",
            description: "Optional product category filter (e.g. 'dairy', 'produce', 'bakery', 'frozen', 'meat', 'snacks', 'beverages')",
          },
          limit: {
            type: "number",
            description: "Max number of results to return (default 10, max 50)",
          },
        },
        required: ["query"],
      },
    },
    {
      name: "find_stores",
      description: "Find Aldi store locations near a given address, city, or zip code.",
      inputSchema: {
        type: "object",
        properties: {
          location: {
            type: "string",
            description: "Address, city name, or zip/postal code to search near",
          },
          radius_miles: {
            type: "number",
            description: "Search radius in miles (default 10, max 50)",
          },
          limit: {
            type: "number",
            description: "Max number of stores to return (default 5, max 20)",
          },
        },
        required: ["location"],
      },
    },
    {
      name: "get_weekly_specials",
      description: "Get current weekly special deals and ALDI Finds for a given store or region.",
      inputSchema: {
        type: "object",
        properties: {
          store_id: {
            type: "string",
            description: "Optional store ID to get location-specific specials",
          },
          category: {
            type: "string",
            description: "Optional category to filter specials (e.g. 'produce', 'meat', 'aldi-finds')",
          },
        },
        required: [],
      },
    },
    {
      name: "get_product_details",
      description: "Get detailed information about a specific Aldi product including nutrition facts, ingredients, and price.",
      inputSchema: {
        type: "object",
        properties: {
          product_id: {
            type: "string",
            description: "The product ID (from search_products results)",
          },
        },
        required: ["product_id"],
      },
    },
    {
      name: "get_store_hours",
      description: "Get operating hours and contact info for a specific Aldi store.",
      inputSchema: {
        type: "object",
        properties: {
          store_id: {
            type: "string",
            description: "The store ID (from find_stores results)",
          },
        },
        required: ["store_id"],
      },
    },
    {
      name: "check_product_availability",
      description: "Check whether a product is available at a specific Aldi store.",
      inputSchema: {
        type: "object",
        properties: {
          product_id: {
            type: "string",
            description: "The product ID to check",
          },
          store_id: {
            type: "string",
            description: "The store ID to check availability at",
          },
        },
        required: ["product_id", "store_id"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "search_products": {
      const { query, category, limit = 10 } = args as {
        query: string;
        category?: string;
        limit?: number;
      };

      const results = mockSearchProducts(query, category, Math.min(limit, 50));
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ query, category, results }, null, 2),
          },
        ],
      };
    }

    case "find_stores": {
      const { location, radius_miles = 10, limit = 5 } = args as {
        location: string;
        radius_miles?: number;
        limit?: number;
      };

      const stores = mockFindStores(location, radius_miles, Math.min(limit, 20));
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ location, radius_miles, stores }, null, 2),
          },
        ],
      };
    }

    case "get_weekly_specials": {
      const { store_id, category } = args as {
        store_id?: string;
        category?: string;
      };

      const specials = mockGetWeeklySpecials(store_id, category);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ store_id, category, specials }, null, 2),
          },
        ],
      };
    }

    case "get_product_details": {
      const { product_id } = args as { product_id: string };
      const product = mockGetProductDetails(product_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(product, null, 2),
          },
        ],
      };
    }

    case "get_store_hours": {
      const { store_id } = args as { store_id: string };
      const hours = mockGetStoreHours(store_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(hours, null, 2),
          },
        ],
      };
    }

    case "check_product_availability": {
      const { product_id, store_id } = args as {
        product_id: string;
        store_id: string;
      };
      const availability = mockCheckAvailability(product_id, store_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(availability, null, 2),
          },
        ],
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// Mock data helpers — replace with real Aldi API calls when available

function mockSearchProducts(query: string, category?: string, limit = 10) {
  const catalog = [
    { id: "p001", name: "Friendly Farms Whole Milk (1 gal)", category: "dairy", price: 3.49, unit: "gallon", brand: "Friendly Farms" },
    { id: "p002", name: "Specially Selected Artisan Sourdough Bread", category: "bakery", price: 3.99, unit: "loaf", brand: "Specially Selected" },
    { id: "p003", name: "Nature's Nectar Orange Juice (52 fl oz)", category: "beverages", price: 3.29, unit: "bottle", brand: "Nature's Nectar" },
    { id: "p004", name: "Appleton Farms Boneless Chicken Breasts (2 lb)", category: "meat", price: 5.99, unit: "2 lb pkg", brand: "Appleton Farms" },
    { id: "p005", name: "SimplyNature Organic Baby Spinach (5 oz)", category: "produce", price: 2.49, unit: "5 oz bag", brand: "SimplyNature" },
    { id: "p006", name: "Millville Honey Nut Cheerios-Style Cereal", category: "breakfast", price: 1.99, unit: "box", brand: "Millville" },
    { id: "p007", name: "Casa Mamita Tortilla Chips (13 oz)", category: "snacks", price: 1.99, unit: "13 oz bag", brand: "Casa Mamita" },
    { id: "p008", name: "Clancy's Kettle Cooked Potato Chips", category: "snacks", price: 1.89, unit: "8 oz bag", brand: "Clancy's" },
    { id: "p009", name: "Kirkwood Frozen Chicken Nuggets (2 lb)", category: "frozen", price: 4.99, unit: "2 lb bag", brand: "Kirkwood" },
    { id: "p010", name: "Mama Cozzi's Rising Crust Pepperoni Pizza", category: "frozen", price: 5.49, unit: "each", brand: "Mama Cozzi's" },
    { id: "p011", name: "Fit & Active Greek Yogurt Variety Pack", category: "dairy", price: 4.49, unit: "4-pack", brand: "Fit & Active" },
    { id: "p012", name: "SimplyNature Organic Bananas", category: "produce", price: 0.49, unit: "lb", brand: "SimplyNature" },
    { id: "p013", name: "Benton's Fudge Mint Cookies", category: "snacks", price: 2.29, unit: "10 oz box", brand: "Benton's" },
    { id: "p014", name: "Reggano Penne Pasta (16 oz)", category: "dry-goods", price: 1.19, unit: "16 oz box", brand: "Reggano" },
    { id: "p015", name: "Priano Marinara Pasta Sauce (24 oz)", category: "dry-goods", price: 1.89, unit: "24 oz jar", brand: "Priano" },
  ];

  const q = query.toLowerCase();
  let filtered = catalog.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  );

  if (category) {
    filtered = filtered.filter((p) => p.category === category.toLowerCase());
  }

  return filtered.slice(0, limit);
}

function mockFindStores(location: string, radiusMiles: number, limit: number) {
  const stores = [
    {
      id: "s001",
      name: "ALDI",
      address: "1234 Main St",
      city: "Springfield",
      state: "IL",
      zip: "62701",
      phone: "(217) 555-0101",
      distance_miles: 0.8,
    },
    {
      id: "s002",
      name: "ALDI",
      address: "5678 Oak Ave",
      city: "Springfield",
      state: "IL",
      zip: "62704",
      phone: "(217) 555-0102",
      distance_miles: 2.3,
    },
    {
      id: "s003",
      name: "ALDI",
      address: "9012 Elm Blvd",
      city: "Chatham",
      state: "IL",
      zip: "62629",
      phone: "(217) 555-0103",
      distance_miles: 5.1,
    },
  ];

  return stores
    .filter((s) => s.distance_miles <= radiusMiles)
    .slice(0, limit)
    .map((s) => ({ ...s, searched_location: location }));
}

function mockGetWeeklySpecials(storeId?: string, category?: string) {
  const specials = [
    { id: "sp001", name: "Appleton Farms Spiral Ham", category: "meat", original_price: 12.99, sale_price: 8.99, valid_through: "2026-03-15" },
    { id: "sp002", name: "Specially Selected Cheesecake", category: "bakery", original_price: 7.99, sale_price: 5.99, valid_through: "2026-03-15" },
    { id: "sp003", name: "Strawberries (1 lb)", category: "produce", original_price: 2.49, sale_price: 1.49, valid_through: "2026-03-15" },
    { id: "sp004", name: "Bremer Pot Stickers (20 oz)", category: "frozen", original_price: 4.99, sale_price: 3.49, valid_through: "2026-03-15" },
    { id: "sp005", name: "ALDI Finds: Crofton Cast Iron Skillet", category: "aldi-finds", original_price: null, sale_price: 14.99, valid_through: "2026-03-19", note: "While supplies last" },
    { id: "sp006", name: "ALDI Finds: Adventuridge Camping Chair", category: "aldi-finds", original_price: null, sale_price: 24.99, valid_through: "2026-03-19", note: "While supplies last" },
  ];

  let filtered = specials;
  if (category) {
    filtered = filtered.filter((s) => s.category === category.toLowerCase());
  }

  return { store_id: storeId ?? "all", week_of: "2026-03-13", items: filtered };
}

function mockGetProductDetails(productId: string) {
  const details: Record<string, object> = {
    p001: {
      id: "p001",
      name: "Friendly Farms Whole Milk (1 gal)",
      brand: "Friendly Farms",
      category: "dairy",
      price: 3.49,
      unit: "gallon",
      upc: "041498000010",
      description: "Grade A whole milk, pasteurized and homogenized.",
      nutrition: {
        serving_size: "1 cup (240ml)",
        calories: 150,
        total_fat_g: 8,
        saturated_fat_g: 5,
        cholesterol_mg: 35,
        sodium_mg: 125,
        total_carbs_g: 12,
        sugars_g: 12,
        protein_g: 8,
        calcium_percent_dv: 25,
        vitamin_d_percent_dv: 15,
      },
      ingredients: "Whole Milk, Vitamin D3.",
      allergens: ["milk"],
      is_organic: false,
    },
  };

  return (
    details[productId] ?? {
      id: productId,
      error: "Product not found. Use search_products to find valid product IDs.",
    }
  );
}

function mockGetStoreHours(storeId: string) {
  const hours: Record<string, object> = {
    s001: {
      store_id: "s001",
      address: "1234 Main St, Springfield, IL 62701",
      phone: "(217) 555-0101",
      hours: {
        monday: "9:00 AM - 8:00 PM",
        tuesday: "9:00 AM - 8:00 PM",
        wednesday: "9:00 AM - 8:00 PM",
        thursday: "9:00 AM - 8:00 PM",
        friday: "9:00 AM - 8:00 PM",
        saturday: "9:00 AM - 8:00 PM",
        sunday: "10:00 AM - 7:00 PM",
      },
      holiday_hours_note: "Hours may vary on holidays. Call ahead to confirm.",
    },
  };

  return (
    hours[storeId] ?? {
      store_id: storeId,
      error: "Store not found. Use find_stores to get valid store IDs.",
    }
  );
}

function mockCheckAvailability(productId: string, storeId: string) {
  // Simulate availability check
  const available = Math.random() > 0.2;
  return {
    product_id: productId,
    store_id: storeId,
    available,
    stock_level: available ? (Math.random() > 0.5 ? "in_stock" : "low_stock") : "out_of_stock",
    last_checked: new Date().toISOString(),
    note: "Availability is estimated and may not reflect real-time inventory.",
  };
}

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("mcp-aldi server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
