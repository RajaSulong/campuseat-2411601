import { Link, useParams, useSearchParams } from "react-router";
import { useVendors } from "../hooks/useVendors.js";
import { useAuth } from "../hooks/useAuth.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";

const categories = ["All", "Main Dish", "Add Ons", "Drinks"];

// Signed-in user: category saved under ce-category-<uid>
function SavedVendorPage({ uid }) {
  const [saved, setSaved] = useLocalStorage("ce-category-" + uid, "All");
  return <VendorView saved={saved} onSave={setSaved} />;
}

// Guest: default "All", nothing is saved
function GuestVendorPage() {
  return <VendorView saved="All" onSave={() => {}} />;
}

function VendorView({ saved, onSave }) {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // The URL wins if it has ?cat=; otherwise use the saved category.
  const urlCat = searchParams.get("cat");
  const wanted = urlCat ?? saved;
  const cat = categories.includes(wanted) ? wanted : "All";

  const { vendors, loading, error, reload } = useVendors();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const vendor = vendors.find((v) => v.id === id);

  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">
          There is no vendor called "{id}". <Link to="/">Back to vendors</Link>
        </p>
      </section>
    );
  }

  const shown = vendor.menu.filter(
    (item) => cat === "All" || item.category === cat,
  );

  function choose(c) {
    onSave(c); // remembered for signed-in users, ignored for guests
    setSearchParams({ cat: c }, { replace: true }); // keeps the URL in sync
  }

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>

      <div className="category-filter">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={c === cat ? "btn active" : "btn"}
            onClick={() => choose(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <MenuList items={shown} />
    </section>
  );
}

function VendorPage() {
  const { user, loading } = useAuth();

  if (loading) return <Loading />; // wait until Firebase says who is signed in

  // key={user.uid} rebuilds the page for a different user, so user B
  // never sees user A's category.
  return user ? (
    <SavedVendorPage key={user.uid} uid={user.uid} />
  ) : (
    <GuestVendorPage />
  );
}

export default VendorPage;
