import { GRADIENTS } from "../../utils/resourceStoreData";
import { thumbUrl } from "../../services/resourceStoreService";

const PATHS = {
  play: "M7 4l13 8-13 8V4z",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 118 0v3",
  cart: "M3 3h2l2.4 12h10.2L20 7H6M9 20h.01M17 20h.01",
  check: "M5 13l4 4L19 7",
  x: "M6 18L18 6M6 6l12 12",
  upload: "M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M16 8l-4-4-4 4M12 4v12",
  phone:
    "M3 5a2 2 0 012-2h3.3a1 1 0 01.95.68l1.5 4.5a1 1 0 01-.5 1.2l-2.3 1.15a11 11 0 005.5 5.5l1.15-2.3a1 1 0 011.2-.5l4.5 1.5a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.7 21 3 14.3 3 6V5z",
  mail: "M3 8l9 6 9-6M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z",
  file: "M7 3h7l5 5v11a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zM14 3v5h5",
};

export const Icon = ({ name, className = "h-4 w-4", filled = false }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={PATHS[name]} />
  </svg>
);

// Shows the resource's thumbnail (uploaded, or its first frame); a coloured placeholder if none exists
export const Thumb = ({ resource, small = false, className = "" }) => (
  <div
    className={`relative aspect-video overflow-hidden bg-gradient-to-br ${
      GRADIENTS[resource.id % GRADIENTS.length]
    } flex items-center justify-center ${className}`}
  >
    <img
      src={thumbUrl(resource.id)}
      alt=""
      className="absolute inset-0 h-full w-full object-cover"
      onError={(e) => { e.currentTarget.style.display = "none"; }}
    />
    <span
      className={`relative flex items-center justify-center rounded-full bg-white/90 text-gray-900 ${
        small ? "h-6 w-6" : "h-11 w-11"
      }`}
    >
      {["", "mp4", "webm"].includes(resource.fileType || "") ? (
        <Icon name="play" filled className={small ? "h-3 w-3" : "h-5 w-5"} />
      ) : (
        <Icon name="file" className={small ? "h-3 w-3" : "h-5 w-5"} />
      )}
    </span>
    {!small && resource.duration && (
      <span className="absolute bottom-2 right-2 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-semibold text-white">
        {resource.duration}
      </span>
    )}
  </div>
);

const CHIP = {
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

export const StatusChip = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${CHIP[status]}`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {status}
  </span>
);