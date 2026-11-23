import { useEffect, useState } from "react";
import { useResourceStore } from "../../contexts/ResourceStoreContext";
import { apiError, streamUrl, thumbUrl, watchResource } from "../../services/resourceStoreService";
import { Icon, Thumb } from "../../components/store/StoreParts";

// Shown inside the Resources page (no separate route)
const ResourceViewer = ({ resourceId, onBack, onSelect }) => {
  const { buyer, resources, statusOf } = useResourceStore();
  const [resource, setResource] = useState(null);
  const [error, setError] = useState("");

  // Asks the server for the details - it only answers if the purchase is approved
  useEffect(() => {
    if (!buyer) {
      onBack();
      return;
    }
    let cancelled = false;
    setError("");
    setResource(null);
    watchResource(resourceId, buyer.type, buyer.numericId)
      .then((r) => !cancelled && setResource(r))
      .catch((e) => !cancelled && setError(apiError(e, "You do not have access to this resource.")));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceId, buyer]);

  // no access -> back to the list
  useEffect(() => {
    if (error) onBack();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  if (!resource) {
    return <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-gray-500">Loading resource...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button onClick={onBack} className="text-sm font-medium text-rose-600 hover:underline">
          ← All resources
        </button>
        <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
          {buyer.type} · {buyer.id}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          {resource.resourceUrl ? (
            <video
              key={resource.id}
              controls
              controlsList="nodownload"
              poster={thumbUrl(resource.id)}
              className="aspect-video w-full rounded-xl bg-black"
              src={streamUrl(resource.id, buyer.type, buyer.numericId)}
            />
          ) : (
            <div className="overflow-hidden rounded-xl">
              <Thumb resource={resource} />
              <p className="bg-gray-100 p-3 text-center text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                The file has not been added yet.
              </p>
            </div>
          )}
          <h1 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">{resource.title}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {resource.lessons} lessons · {resource.duration}
          </p>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{resource.description}</p>
        </div>

        <aside className="h-fit rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-2 font-semibold text-gray-900 dark:text-white">My resources</h2>
          <ul className="space-y-1 text-sm">
            {resources.map((r) =>
              statusOf(r.id) === "owned" ? (
                <li key={r.id}>
                  <button
                    onClick={() => onSelect(r.id)}
                    className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-gray-800 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    <Icon name="play" filled className="h-3 w-3 text-green-600" /> {r.title}
                  </button>
                </li>
              ) : (
                <li key={r.id} className="flex items-center gap-2 px-2 py-1.5 text-gray-400">
                  <Icon name="lock" className="h-3 w-3" /> {r.title}
                </li>
              )
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
};

export default ResourceViewer;