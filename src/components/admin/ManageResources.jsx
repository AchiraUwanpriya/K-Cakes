import { useCallback, useEffect, useState } from "react";
import { money } from "../../utils/resourceStoreData";
import { apiError, getAllResources, saveResource } from "../../services/resourceStoreService";
import { Thumb } from "../store/StoreParts";
import ResourceFilesEditor from "./ResourceFilesEditor";


const EMPTY = {
  title: "", tag: "", description: "", lessons: 0, duration: "", price: "",
  includedForStudents: false, isActive: true, removeThumbnail: false, file: null, thumbnail: null,
};

const field =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white";
const label = "block text-sm font-medium text-gray-700 dark:text-gray-300";

const ManageResources = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | a resource
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);

  const load = useCallback(async () => {
    try {
      setItems(await getAllResources());
    } catch (e) {
      setError(apiError(e, "Could not load resources."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const check = (k) => (e) => setForm({ ...form, [k]: e.target.checked });

  const startAdd = () => {
    setForm(EMPTY);
    setError("");
    setMessage("");
    setEditing("new");
  };

  const startEdit = (r) => {
    setForm({
      title: r.title, tag: r.tag || "", description: r.description || "",
      lessons: r.lessons || 0, duration: r.duration || "", price: r.price,
      includedForStudents: !!r.includedForStudents, isActive: r.isActive !== false,
      removeThumbnail: false, file: null, thumbnail: null,
    });
    setError("");
    setMessage("");
    setEditing(r);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (editing === "new" && !form.file) return setError("Please choose the resource file.");

    setBusy(true);
    setProgress(0);
    try {
      await saveResource(editing === "new" ? null : editing.id, form, setProgress);
      await load();
      setEditing(null);
      setMessage("Saved.");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4">
      {message && <p className="mb-3 text-sm text-green-600">{message}</p>}
      {error && !editing && <p className="mb-3 text-sm text-red-600">{error}</p>}

      {editing ? (
        <form
          onSubmit={submit}
          className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800"
        >
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            {editing === "new" ? "Add resource" : "Edit resource"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={`${label} sm:col-span-2`}>
              Title
              <input required maxLength={150} className={field} value={form.title} onChange={set("title")} />
            </label>

            <label className={label}>
              Category
              <input maxLength={50} className={field} value={form.tag} onChange={set("tag")} />
            </label>

            <label className={label}>
              Price (LKR)
              <input required type="number" min="0" step="0.01" className={field} value={form.price} onChange={set("price")} />
            </label>

            <label className={label}>
              Lessons
              <input type="number" min="0" className={field} value={form.lessons} onChange={set("lessons")} />
            </label>

            <label className={label}>
              Duration (e.g. 1:24:10)
              <input maxLength={20} className={field} value={form.duration} onChange={set("duration")} />
            </label>

            <label className={`${label} sm:col-span-2`}>
              Description
              <textarea rows={3} maxLength={500} className={field} value={form.description} onChange={set("description")} />
            </label>

            <label className={`${label} sm:col-span-2`}>
              Main file (video or document){editing !== "new" && " - leave empty to keep the current file"}
              <input
                type="file"
                accept=".mp4,.webm,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip"
                className={field}
                onChange={(e) => setForm({ ...form, file: e.target.files[0] || null })}
              />
              {editing !== "new" && editing.resourceUrl && (
                <span className="mt-1 block text-xs text-gray-500">Current file: {editing.resourceUrl}</span>
              )}
            </label>

            <div className="sm:col-span-2">
              {editing !== "new" ? (
                <ResourceFilesEditor resourceId={editing.id} />
              ) : (
                <p className="text-xs text-gray-500">
                  Save the resource first, then click Edit to attach more files.
                </p>
              )}
            </div>

            <label className={`${label} sm:col-span-2`}>
              Thumbnail (optional, JPG or PNG)
              <input
                type="file"
                accept="image/png,image/jpeg"
                className={field}
                onChange={(e) => setForm({ ...form, thumbnail: e.target.files[0] || null })}
              />
              <span className="mt-1 block text-xs text-gray-500">
                If you skip this, the first frame of the video is used.
              </span>
            </label>

            {editing !== "new" && editing.thumbnailUrl && (
              <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 sm:col-span-2">
                <input type="checkbox" checked={form.removeThumbnail} onChange={check("removeThumbnail")} />
                Remove the uploaded thumbnail (use the video's first frame)
              </label>
            )}

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" checked={form.includedForStudents} onChange={check("includedForStudents")} />
              Free for academy students
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" checked={form.isActive} onChange={check("isActive")} />
              Show in the store
            </label>
          </div>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

          {busy && (
            <div className="mt-4">
              <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                {progress < 100 ? `Uploading ${progress}%` : "Saving..."}
              </p>
            </div>
          )}

          <div className="mt-5 flex gap-2">
            <button
              disabled={busy}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? "Please wait..." : "Save"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setEditing(null)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-600 dark:text-gray-300"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <button
            onClick={startAdd}
            className="mb-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            + Add resource
          </button>

          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-700/50">
                <tr>
                  {["Resource", "Category", "Price", "Students", "Status", ""].map((h) => (
                    <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id} className="border-t border-gray-100 dark:border-gray-700">
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-3">
                        <div className="w-16 shrink-0"><Thumb resource={r} small /></div>
                        <span className="font-medium text-gray-900 dark:text-white">{r.title}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">{r.tag}</td>
                    <td className="px-3 py-2.5">{money(r.price)}</td>
                    <td className="px-3 py-2.5">{r.includedForStudents ? "Free" : "Paid"}</td>
                    <td className="px-3 py-2.5">
                      {r.isActive ? (
                        <span className="text-green-600">Visible</span>
                      ) : (
                        <span className="text-gray-400">Hidden</span>
                      )}
                      {!r.resourceUrl && <div className="text-xs text-amber-600">No file</div>}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button onClick={() => startEdit(r)} className="font-medium text-indigo-600 hover:underline">
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
                {loading && (
                  <tr><td colSpan={6} className="px-3 py-8 text-center text-gray-500">Loading...</td></tr>
                )}
                {!loading && items.length === 0 && (
                  <tr><td colSpan={6} className="px-3 py-8 text-center text-gray-500">No resources yet. Add the first one.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default ManageResources;