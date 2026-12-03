import { useState } from "react";
import { streamUrl, thumbUrl } from "../../services/resourceStoreService";

// Resource with several files: one big viewer plus a button per file
const ResourceFilesViewer = ({ resource, buyer }) => {
  const files = resource.files || [];
  const [activeId, setActiveId] = useState(files[0] ? files[0].id : 0);
  const active = files.find((f) => f.id === activeId) || files[0];
  if (!active) return null;

  const src = `${streamUrl(resource.id, buyer.type, buyer.numericId)}&fileId=${active.id}`;
  const isVideo = ["mp4", "webm"].includes(active.type);

  return (
    <div>
      {active.type === "pdf" ? (
        <iframe
          title={active.name}
          src={src}
          className="h-[75vh] w-full rounded-xl border border-gray-200 bg-white dark:border-gray-700"
        />
      ) : isVideo ? (
        <video
          key={active.id}
          controls
          controlsList="nodownload"
          poster={thumbUrl(resource.id)}
          src={src}
          className="aspect-video w-full rounded-xl bg-black"
        />
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {active.name} ({active.type.toUpperCase()})
          </p>
          <a
            href={src}
            className="mt-4 inline-flex rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Download
          </a>
        </div>
      )}

      <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">
        Files in this resource ({files.length})
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {files.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setActiveId(f.id)}
            className={`max-w-xs truncate rounded-lg border px-3 py-1.5 text-sm ${
              f.id === active.id
                ? "border-rose-600 bg-rose-50 text-rose-700 dark:bg-rose-900/20"
                : "border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            }`}
          >
            <span className="mr-1.5 text-[10px] font-semibold uppercase">{f.type}</span>
            {f.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ResourceFilesViewer;