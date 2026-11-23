import { useCallback, useEffect, useState } from "react";
import { money } from "../../utils/resourceStoreData";
import { apiError, decideRequest, fileUrl, getRequests, refOf } from "../../services/resourceStoreService";
import { Icon, StatusChip } from "../../components/store/StoreParts";
import ManageResources from "../../components/admin/ManageResources";

const TABS = ["Pending", "Approved", "Rejected", "All"];

const ResourceRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("Pending");
  const [view, setView] = useState("requests"); // "requests" | "manage"
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    try {
      setRequests(await getRequests());
      setError("");
    } catch (e) {
      setError(apiError(e, "Could not load requests."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const decide = async (id, status) => {
    setBusy(true);
    try {
      await decideRequest(id, status);
      await load();
    } catch (e) {
      setError(apiError(e));
    } finally {
      setBusy(false);
    }
  };

  const count = (s) => requests.filter((r) => r.status === s).length;
  const rows = requests.filter((r) => tab === "All" || r.status === tab);
  const open = requests.find((r) => r.id === selected);
  const when = (d) =>
    new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  const isPdf = (p) => /\.pdf$/i.test(p || "");

  const viewTabs = (
    <div className="mt-4 inline-flex rounded-lg bg-gray-100 p-1 dark:bg-gray-700">
      {[["requests", "Requests"], ["manage", "Manage Resources"]].map(([k, l]) => (
        <button
          key={k}
          onClick={() => setView(k)}
          className={`rounded-md px-4 py-1.5 text-sm font-medium ${
            view === k ? "bg-white text-indigo-600 shadow dark:bg-gray-800" : "text-gray-600 dark:text-gray-300"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );

  if (view === "manage") {
    return (
      <div className="p-4 sm:p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Resource Requests</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Add, edit or hide the resources that are for sale.
        </p>
        {viewTabs}
        <ManageResources />
      </div>
    );
  }

  const stats = [
    ["Pending", count("Pending"), "text-amber-600"],
    ["Approved", count("Approved"), "text-green-600"],
    ["Rejected", count("Rejected"), "text-red-600"],
  ];

  return (
    <div className="p-4 sm:p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Resource Requests</h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Check the payment slip, then approve to unlock the resources for the buyer.
      </p>
      {viewTabs}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-5 grid grid-cols-3 gap-3 sm:max-w-md">
        {stats.map(([label, n, color]) => (
          <div key={label} className="rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800">
            <p className="text-xs text-gray-500">{label}</p>
            <p className={`text-2xl font-bold ${color}`}>{n}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex gap-1 border-b border-gray-200 dark:border-gray-700">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-700/50">
              <tr>
                {["Ref", "Buyer", "Type", "Items", "Amount", "Slip", "Date", "Status"].map((h) => (
                  <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => setSelected(r.id)}
                  className={`cursor-pointer border-t border-gray-100 hover:bg-indigo-50/50 dark:border-gray-700 dark:hover:bg-gray-700/40 ${
                    selected === r.id ? "bg-indigo-50 dark:bg-gray-700/60" : ""
                  }`}
                >
                  <td className="px-3 py-2.5 font-medium">{refOf(r.id)}</td>
                  <td className="px-3 py-2.5">
                    {r.name}
                    <div className="text-xs text-gray-500">{r.buyerType === "Student" ? "S" : "V"}-{r.buyerId}</div>
                  </td>
                  <td className="px-3 py-2.5">{r.buyerType}</td>
                  <td className="px-3 py-2.5">{r.items.length}</td>
                  <td className="px-3 py-2.5">{money(r.amount)}</td>
                  <td className="px-3 py-2.5">{r.slipPath ? "Uploaded" : <span className="text-gray-400">None</span>}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{when(r.date)}</td>
                  <td className="px-3 py-2.5"><StatusChip status={r.status} /></td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-500">No requests here.</td></tr>
              )}
              {loading && (
                <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-500">Loading...</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <aside className="h-fit rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          {!open ? (
            <p className="text-sm text-gray-500">Select a request to see its details.</p>
          ) : (
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-gray-900 dark:text-white">{refOf(open.id)}</h2>
                <StatusChip status={open.status} />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{open.name}</p>
                <p className="text-xs text-gray-500">{open.buyerType === "Student" ? "S" : "V"}-{open.buyerId} · {open.buyerType}</p>
                <p className="mt-1 text-gray-600 dark:text-gray-400">{open.phone}</p>
                <p className="text-gray-600 dark:text-gray-400">{open.email}</p>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold uppercase text-gray-500">Resources</p>
                <ul className="list-disc pl-4 text-gray-700 dark:text-gray-300">
                  {open.items.map((i) => <li key={i.id}>{i.title}</li>)}
                </ul>
                <p className="mt-1 font-semibold">{money(open.amount)}</p>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold uppercase text-gray-500">Payment slip</p>
                {open.slipPath ? (
                  <div className="space-y-2">
                    {!isPdf(open.slipPath) && (
                      <img src={fileUrl(open.slipPath)} alt="Payment slip" className="max-h-64 w-full rounded-lg border border-gray-200 object-contain dark:border-gray-600" />
                    )}
                    <a
                      href={fileUrl(open.slipPath)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-lg border border-gray-200 p-3 text-indigo-600 hover:bg-indigo-50 dark:border-gray-600"
                    >
                      <Icon name="file" className="h-5 w-5" /> Open slip
                    </a>
                  </div>
                ) : (
                  <p className="text-gray-500">No slip uploaded yet.</p>
                )}
              </div>
              {open.status === "Pending" && (
                <div className="flex gap-2 pt-1">
                  <button
                    disabled={busy}
                    onClick={() => decide(open.id, "Approved")}
                    className="flex-1 rounded-lg bg-green-600 py-2 font-medium text-white hover:bg-green-700 disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => decide(open.id, "Rejected")}
                    className="flex-1 rounded-lg border border-red-300 py-2 font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 dark:hover:bg-red-900/20"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default ResourceRequests;