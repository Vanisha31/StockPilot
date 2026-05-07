"use client";

import { FormEvent, useMemo, useState } from "react";
import { Heart, MapPin, Plus, Search, ShieldCheck, SlidersHorizontal, Star } from "lucide-react";

type Product = {
  id: string;
  sku: string;
  name: string;
  description?: string | null;
  condition: string;
  imageUrl?: string | null;
  location: string;
  sellerName: string;
  sellerRating: string;
  isVerified: boolean;
  isFlagged: boolean;
  price: string;
  cost: string;
  stock: number;
  category: { name: string };
  supplier?: { name: string } | null;
};

type Category = { id: string; name: string };
type Supplier = { id: string; name: string };

export function ProductsManager({
  products,
  categories,
  suppliers
}: {
  products: Product[];
  categories: Category[];
  suppliers: Supplier[];
}) {
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [maxBudget, setMaxBudget] = useState(2000);
  const [category, setCategory] = useState("All");
  const [nearbyOnly, setNearbyOnly] = useState(true);

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => !product.isFlagged)
      .filter((product) => Number(product.price) <= maxBudget)
      .filter((product) => category === "All" || product.category.name === category)
      .filter((product) => !nearbyOnly || ["Hostel A", "Library block", "Engineering block", "Hostel C"].includes(product.location))
      .filter((product) => {
        const haystack = `${product.name} ${product.description} ${product.location} ${product.category.name}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
      })
      .sort((a, b) => Number(a.price) - Number(b.price));
  }, [category, maxBudget, nearbyOnly, products, query]);

  async function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Publishing listing...");
    const form = new FormData(event.currentTarget);
    const price = Number(form.get("price") || 0);

    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sku: form.get("sku"),
        name: form.get("name"),
        description: form.get("description"),
        condition: form.get("condition"),
        imageUrl: form.get("imageUrl"),
        location: form.get("location"),
        sellerName: form.get("sellerName"),
        sellerRating: form.get("sellerRating") || 4.5,
        isVerified: true,
        isFlagged: false,
        views: 0,
        price,
        cost: Math.max(Math.round(price * 0.65), 0),
        stock: form.get("stock"),
        reorderLevel: 0,
        categoryId: form.get("categoryId"),
        supplierId: form.get("supplierId") || null
      })
    });

    if (!response.ok) {
      setMessage("Listing could not be saved. Check required fields and SKU uniqueness.");
      return;
    }

    setMessage("Listing published.");
    event.currentTarget.reset();
    window.location.reload();
  }

  return (
    <section className="marketplace-layout">
      <div className="panel marketplace-feed">
        <div className="panel-head stacked-head">
          <div>
            <div className="panel-title">Student deal feed</div>
            <p>Search, filter by budget, and find verified listings around campus.</p>
          </div>
          <div className="feed-tools">
            <label className="search-box">
              <Search size={17} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search books, gadgets, notes" />
            </label>
            <label className="mini-control">
              <SlidersHorizontal size={17} />
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option>All</option>
                {categories.map((item) => (
                  <option key={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="budget-row">
            <span>Max budget: Rs. {maxBudget.toLocaleString("en-IN")}</span>
            <input type="range" min="100" max="2500" step="50" value={maxBudget} onChange={(event) => setMaxBudget(Number(event.target.value))} />
            <label className="toggle-row">
              <input type="checkbox" checked={nearbyOnly} onChange={(event) => setNearbyOnly(event.target.checked)} />
              Nearby only
            </label>
          </div>
        </div>

        <div className="listing-grid">
          {filteredProducts.map((product) => (
            <article className="listing-card" key={product.id}>
              <div className="listing-image" style={{ backgroundImage: product.imageUrl ? `url(${product.imageUrl})` : undefined }}>
                <button type="button" className="icon-button" title="Add to wishlist">
                  <Heart size={17} />
                </button>
              </div>
              <div className="listing-body">
                <div className="listing-meta">
                  <span>{product.category.name}</span>
                  <span>{product.condition}</span>
                </div>
                <h2>{product.name}</h2>
                <p>{product.description}</p>
                <div className="listing-footer">
                  <strong>Rs. {Number(product.price).toLocaleString("en-IN")}</strong>
                  <span className="rating">
                    <Star size={14} />
                    {Number(product.sellerRating).toFixed(1)}
                  </span>
                </div>
                <div className="seller-row">
                  <span>
                    <MapPin size={14} />
                    {product.location}
                  </span>
                  <span>
                    {product.isVerified && <ShieldCheck size={14} />}
                    {product.sellerName}
                  </span>
                </div>
              </div>
            </article>
          ))}
          {filteredProducts.length === 0 && <div className="empty">No listings match this budget and search.</div>}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <div className="panel-title">Create seller listing</div>
            <p>Students can list books, gadgets, notes, and hostel essentials.</p>
          </div>
        </div>
        <form className="form-grid" onSubmit={createProduct}>
          <label>
            Listing code
            <input name="sku" required placeholder="BOOK-OS-01" />
          </label>
          <label>
            Category
            <select name="categoryId" required>
              {categories.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="full">
            Title
            <input name="name" required placeholder="Semester 4 DBMS notes" />
          </label>
          <label>
            Price
            <input name="price" required type="number" min="1" step="1" />
          </label>
          <label>
            Quantity
            <input name="stock" required type="number" min="1" defaultValue="1" />
          </label>
          <label>
            Condition
            <select name="condition" defaultValue="Good">
              <option>Like new</option>
              <option>Very good</option>
              <option>Good</option>
              <option>Digital + print</option>
            </select>
          </label>
          <label>
            Location
            <input name="location" required placeholder="Hostel A" />
          </label>
          <label>
            Seller
            <select name="supplierId">
              <option value="">Independent seller</option>
              {suppliers.map((supplier) => (
                <option value={supplier.id} key={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Seller name
            <input name="sellerName" required placeholder="Your name" />
          </label>
          <label>
            Rating
            <input name="sellerRating" type="number" min="0" max="5" step="0.1" defaultValue="4.5" />
          </label>
          <label className="full">
            Image URL
            <input name="imageUrl" type="url" placeholder="https://..." />
          </label>
          <label className="full">
            Description
            <textarea name="description" placeholder="Mention edition, condition, pickup point, or bundle details." />
          </label>
          <button className="full" type="submit">
            <Plus size={17} />
            Publish listing
          </button>
          {message && <p className="full">{message}</p>}
        </form>
      </div>
    </section>
  );
}
