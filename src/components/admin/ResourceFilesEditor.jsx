import { useEffect, useRef, useState } from "react";
import {
  getResourceFiles,
  addResourceFiles,
  removeResourceFile,
  apiError,
} from "../../services/resourceStoreService";

// Lists every file of a resource with an X to remove it, and lets you add several at once
const ResourceFilesEditor = ({ resourceId }) => {
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    let live = true;
    getResourceFiles(resourceId)
      .then((f) => live && setFiles(f))
      .catch((e) => live && setError(apiError(e)));
    return () => {
      live = false;
    };
  }, [resourceId]);

  const onPick = async (e) => {
    const picked = e.target.files;
    if (!picked || picked.length === 0) return;
    setError("");
    setBusy(true);
    setProgress(0);
    try {
      setFiles(await addResourceFiles(resourceId, picked, setProgress));
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onRemove = async (f) => {
    if (!window.confirm(`Remove "${f.name}" from this resource?`)) return;
    setError("");
    setBusy(true);
    try {
      setFiles(await removeResourceFile(resourceId, f.id));
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
        Files in this resource ({files.length})
      </p>

      <ul className="mt-2 space-y-2">
        {files.map((f) => (
          <li
            key={f.id}
            className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-3 py-2 text-sm dark:bg-gray-800"
          >
            <span className="min-w-0 truncate text-gray-800 dark:text-gray-200">
              <span className="mr-2 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-rose-700">
                {f.type || "file"}
              </span>
              {f.name}
            </span>
            {files.length > 1 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onRemove(f)}
                aria-label={`Remove ${f.name}`}
                title="Remove this file"
                className="shrink-0 rounded-full p-1 text-gray-400 hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                  <path d="M5.3 5.3a1 1 0 011.4 0L10 8.6l3.3-3.3a1 1 0 111.4 1.4L11.4 10l3.3 3.3a1 1 0 01-1.4 1.4L10 11.4l-3.3 3.3a1 1 0 01-1.4-1.4L8.6 10 5.3 6.7a1 1 0 010-1.4z" />
                </svg>
              </button>
            )}
          </li>
        ))}
      </ul>

      <label className="mt-3 block text-sm text-gray-700 dark:text-gray-300">
        Add more files (you can pick several)
        <input
          ref={inputRef}
          type="file"
          multiple
          disabled={busy}
          accept=".mp4,.webm,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip"
          onChange={onPick}
          className="mt-1 block w-full text-sm"
        />
      </label>

      {busy && progress > 0 && progress < 100 && (
        <div className="mt-2 h-2 w-full overflow-hidden rounded bg-gray-200">
          <div className="h-full bg-rose-600" style={{ width: `${progress}%` }} />
        </div>
      )}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default ResourceFilesEditor;