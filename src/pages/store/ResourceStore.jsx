import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ResourceViewer from "./ResourceViewer";
import { useResourceStore } from "../../contexts/ResourceStoreContext";
import { FILTERS, ACADEMY_CONTACT, money } from "../../utils/resourceStoreData";
import { apiError, refOf, uploadSlip } from "../../services/resourceStoreService";
import { Icon, Thumb } from "../../components/store/StoreParts";

const ResourceStore = () => {
  const navigate = useNavigate();
  const [viewingId, setViewingId] = useState(null);
  const { buyer, resources, loading, cart, statusOf, toggleCart, requestToBuy } = useResourceStore();
  const [filter, setFilter] = useState("All");
  const [sent, setSent] = useState(null); // { id, amount, slipName }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (viewingId) {
    return (
      <ResourceViewer
        resourceId={viewingId}
        onBack={() => setViewingId(null)}
        onSelect={setViewingId}
      />
    );
  }

  const list = resources.filter((r) => filter === "All" || r.tag === filter);
  const cartItems = cart.map((id) => resources.find((r) => r.id === id)).filter(Boolean);
  const total = cartItems.reduce((s, r) => s + r.price, 0);

  const handleRequest = async () => {
    if (!buyer) return navigate("/visitor-login");
    setBusy(true);
    setError("");
    try {
      const created = await requestToBuy();
      setSent({ ...created, slipName: "" });
    } catch (e) {
      setError(apiError(e));
    } finally {
      setBusy(false);
    }
  };

  const handleSlip = async (file) => {
    if (!file || !sent) return;
    setBusy(true);
    setError("");
    try {
      await uploadSlip(sent.id, file);
      setSent({ ...sent, slipName: file.name });
    } catch (e) {
      setError(apiError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Learning resources</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Learn at home. Add resources to your cart, send a request, pay, and open them once approved.
          {buyer?.type === "Student" && " Some resources are already included for academy students."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Catalog */}
        <div>
          <div className="mb-4 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  filter === f
                    ? "border-rose-600 bg-rose-600 text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:border-rose-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {loading && <p className="text-sm text-gray-500">Loading resources...</p>}
          {!loading && list.length === 0 && <p className="text-sm text-gray-500">No resources found.</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            {list.map((r) => {
              const st = statusOf(r.id);
              const inCart = cart.includes(r.id);
              return (
                <div
                  key={r.id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800"
                >
                  <Thumb resource={r} />
                  <div className="p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-rose-600">
                      {r.tag}
                      {r.includedForStudents && (
                        <span className="rounded bg-green-100 px-1.5 py-0.5 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                          Free for students
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-semibold text-gray-900 dark:text-white">{r.title}</h3>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{r.description}</p>
                    {(r.lessons > 0 || r.duration) && (
                      <p className="mt-2 text-xs text-gray-500">
                        {r.lessons > 0 && `${r.lessons} lessons`}
                        {r.lessons > 0 && r.duration && " · "}
                        {r.duration}
                      </p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-bold text-gray-900 dark:text-white">{money(r.price)}</span>
                      {st === "owned" ? (
                        <button
                          onClick={() => setViewingId(r.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
                        >
                          <Icon name="play" filled className="h-3 w-3" /> Open
                        </button>
                      ) : st === "pending" ? (
                        <span className="rounded-lg bg-amber-100 px-3 py-1.5 text-sm font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                          Awaiting approval
                        </span>
                      ) : (
                        <button
                          onClick={() => toggleCart(r.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${
                            inCart
                              ? "border border-rose-600 text-rose-600"
                              : "bg-rose-600 text-white hover:bg-rose-700"
                          }`}
                        >
                          <Icon name={inCart ? "check" : "cart"} />
                          {inCart ? "In cart" : "Add to cart"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cart / request panel */}
        <aside className="h-fit rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:sticky lg:top-20">
          {sent ? (
            <div>
              <div className="mb-3 flex items-center gap-2 text-green-600">
                <Icon name="check" className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Request sent</h2>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Reference <b>{refOf(sent.id)}</b> · {money(sent.amount)}. Pay using the details below, then upload your slip. The admin will approve it.
              </p>
              <div className="mt-4 space-y-2 rounded-lg bg-rose-50 p-3 text-sm dark:bg-gray-700/50">
                <div className="flex items-center gap-2"><Icon name="phone" /> {ACADEMY_CONTACT.phone}</div>
                <div className="flex items-center gap-2"><Icon name="mail" /> {ACADEMY_CONTACT.email}</div>
              </div>
              <label className="mt-4 flex cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed border-gray-300 p-4 text-center text-sm text-gray-600 hover:border-rose-400 dark:border-gray-600 dark:text-gray-400">
                <Icon name="upload" className="h-5 w-5" />
                {busy ? "Uploading..." : sent.slipName ? `Uploaded: ${sent.slipName}` : "Upload payment slip (JPG, PNG or PDF)"}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  disabled={busy}
                  onChange={(e) => handleSlip(e.target.files[0])}
                />
              </label>
              {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
              <button
                onClick={() => setSent(null)}
                className="mt-4 w-full rounded-lg border border-gray-300 py-2 text-sm font-medium text-gray-700 dark:border-gray-600 dark:text-gray-300"
              >
                Continue browsing
              </button>
            </div>
          ) : (
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                <Icon name="cart" className="h-5 w-5" /> Your cart
              </h2>
              {cartItems.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">Nothing here yet. Add some from the list.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {cartItems.map((r) => (
                    <li key={r.id} className="flex items-center gap-3">
                      <div className="w-16 shrink-0"><Thumb resource={r} small /></div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{r.title}</p>
                        <p className="text-xs text-gray-500">{money(r.price)}</p>
                      </div>
                      <button onClick={() => toggleCart(r.id)} className="text-gray-400 hover:text-red-600" aria-label="Remove">
                        <Icon name="x" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-700">
                <span className="text-sm text-gray-600 dark:text-gray-400">Total</span>
                <span className="font-bold text-gray-900 dark:text-white">{money(total)}</span>
              </div>
              {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
              <button
                disabled={!cartItems.length || busy}
                onClick={handleRequest}
                className="mt-4 w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? "Sending..." : "Request to buy"}
              </button>
              {!buyer && (
                <p className="mt-3 text-xs text-gray-500">
                  You will be asked to sign in first. Academy students can use the normal{" "}
                  <Link to="/login" className="text-rose-600 underline">student login</Link>.
                </p>
              )}
              <ol className="mt-4 list-decimal space-y-1 pl-4 text-xs text-gray-500">
                <li>Send the request</li>
                <li>Pay and upload the slip</li>
                <li>Admin approves, then you open it</li>
              </ol>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default ResourceStore;