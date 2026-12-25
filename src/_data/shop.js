// Products from the Fourthwall shop, fetched once per build.
// The token comes from the FOURTHWALL_STOREFRONT_TOKEN environment variable
// (Cloudflare Pages settings, or a local .env file). Never put it in this file.
// If the token is missing or Fourthwall can't be reached, the build still
// works: the shop page just shows a link to the full shop.

const SHOP_URL = "https://shop.chanchan.world";
const API = "https://storefront-api.fourthwall.com/v1/collections/all/products";

function formatPrice(price) {
    if (!price || typeof price.value !== "number") return "";
    try {
        return new Intl.NumberFormat("en-US", { style: "currency", currency: price.currency || "USD" })
            .format(price.value);
    } catch {
        return "$" + price.value;
    }
}

export default async function () {
    const token = process.env.FOURTHWALL_STOREFRONT_TOKEN;
    const shop = { url: SHOP_URL, products: [] };

    if (!token) {
        console.warn("[shop] FOURTHWALL_STOREFRONT_TOKEN not set; shop page will only link out.");
        return shop;
    }

    try {
        let page = 0;
        let more = true;
        while (more && page < 10) {
            // The timestamp makes every build ask for a new URL, so Fourthwall
            // can't answer with an old cached product list
            const url = `${API}?storefront_token=${encodeURIComponent(token)}&currency=USD&size=50&page=${page}&_=${Date.now()}`;
            const res = await fetch(url, { cache: "no-store", headers: { "Cache-Control": "no-cache" } });
            if (!res.ok) throw new Error("HTTP " + res.status);
            const data = await res.json();

            for (const p of data.results || []) {
                const prices = (p.variants || [])
                    .map((v) => v.unitPrice)
                    .filter((pr) => pr && typeof pr.value === "number");
                const lowest = prices.sort((a, b) => a.value - b.value)[0];
                const varies = prices.some((pr) => pr.value !== lowest?.value);
                const image = (p.images || [])[0];

                console.log(`[shop]   ${p.name} (${p.state && p.state.type})`);
                shop.products.push({
                    name: p.name,
                    url: `${SHOP_URL}/products/${p.slug}`,
                    image: image ? image.url : "",
                    price: (varies ? "from " : "") + formatPrice(lowest),
                    soldOut: p.state && p.state.type === "SoldOut"
                });
            }

            more = !!(data.paging && data.paging.hasNextPage);
            page++;
        }
        console.log(`[shop] ${shop.products.length} product(s) from Fourthwall`);
    } catch (err) {
        console.warn("[shop] Could not load products from Fourthwall:", err.message);
        shop.products = [];
    }

    return shop;
}