import axios from "axios";

const pick = (o, a, b, d = null) => o?.[a] ?? o?.[b] ?? d;

export const refOf = (id) => `#RR-${String(id).padStart(4, "0")}`;

// "/Uploads/..." -> full URL on the API server
export const fileUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const root = String(axios.defaults.baseURL || "").replace(/\/api\/?$/, "");
  return `${root}${path.startsWith("/") ? "" : "/"}${path}`;
};

const mapResource = (r) => ({
  id: pick(r, "resourceID", "ResourceID"),
  title: pick(r, "title", "Title", ""),
  tag: pick(r, "tag", "Tag", ""),
  description: pick(r, "description", "Description", ""),
  lessons: pick(r, "lessonCount", "LessonCount", 0),
  duration: pick(r, "duration", "Duration", ""),
  price: Number(pick(r, "price", "Price", 0)),
  includedForStudents: pick(r, "includeForStudents", "IncludeForStudents", false),
  thumbnailUrl: pick(r, "thumbnailURL", "ThumbnailURL", ""),
  resourceUrl: pick(r, "resourceURL", "ResourceURL", ""),
  fileType: pick(r, "fileType", "FileType", ""),
  files: (pick(r, "files", "Files", []) || []).map((f) => ({
    id: f.fileID ?? f.FileID ?? 0,
    name: f.name ?? f.Name ?? "",
    type: f.fileType ?? f.FileType ?? "",
  })),
});

const mapRequest = (r) => ({
  id: pick(r, "resourceRequestID", "ResourceRequestID"),
  buyerType: pick(r, "buyerType", "BuyerType", ""),
  buyerId: pick(r, "buyerID", "BuyerID"),
  name: pick(r, "buyerName", "BuyerName", ""),
  phone: pick(r, "phone", "Phone", ""),
  email: pick(r, "email", "Email", ""),
  amount: Number(pick(r, "totalAmount", "TotalAmount", 0)),
  slipPath: pick(r, "slipPath", "SlipPath", ""),
  status: pick(r, "status", "Status", "Pending"),
  date: pick(r, "createdDate", "CreatedDate"),
  items: (pick(r, "items", "Items", []) || []).map((i) => ({
    id: pick(i, "resourceID", "ResourceID"),
    title: pick(i, "title", "Title", ""),
    price: Number(pick(i, "price", "Price", 0)),
  })),
});

const mapVisitor = (v) => ({
  visitorID: pick(v, "visitorID", "VisitorID"),
  fullName: pick(v, "fullName", "FullName", ""),
  email: pick(v, "email", "Email", ""),
  phone: pick(v, "phone", "Phone", ""),
});

// Turns an API error into a readable message
export const apiError = (err, fallback = "Something went wrong. Please try again.") => {
  const d = err?.response?.data;
  if (typeof d === "string" && d) return d;
  return d?.message || d?.Message || fallback;
};

export const getResources = async () =>
  ((await axios.get("/ResourceStore/Resources")).data || []).map(mapResource);

// -> { [resourceID]: "pending" | "approved" }
export const getAccess = async (buyerType, buyerId) => {
  const rows = (await axios.get("/ResourceStore/Access", { params: { buyerType, buyerId } })).data || [];
  const map = {};
  rows.forEach((r) => {
    map[pick(r, "resourceID", "ResourceID")] = String(pick(r, "status", "Status", "")).toLowerCase();
  });
  return map;
};

// Thumbnail image (uploaded one, or the file's first frame). 404 if neither exists.
export const thumbUrl = (resourceId) => `${axios.defaults.baseURL}/ResourceStore/Thumb/${resourceId}`;

// Address the <video> tag plays from (the server checks approval before sending the file)
export const streamUrl = (resourceId, buyerType, buyerId) =>
  `${axios.defaults.baseURL}/ResourceStore/Stream/${resourceId}?buyerType=${buyerType}&buyerId=${buyerId}`;

export const watchResource = async (resourceId, buyerType, buyerId) =>
  mapResource((await axios.get(`/ResourceStore/Watch/${resourceId}`, { params: { buyerType, buyerId } })).data);

export const registerVisitor = async ({ name, email, phone, password }) =>
  mapVisitor(
    (await axios.post("/ResourceStore/Visitors/Register", {
      FullName: name, Email: email, Phone: phone, Password: password,
    })).data
  );

export const loginVisitor = async (email, password) =>
  mapVisitor((await axios.post("/ResourceStore/Visitors/Login", { Email: email, Password: password })).data);

export const createRequest = async (buyerType, buyerId, resourceIds) => {
  const r = (await axios.post("/ResourceStore/Requests", {
    BuyerType: buyerType, BuyerID: buyerId, ResourceIDs: resourceIds,
  })).data;
  return { id: pick(r, "resourceRequestID", "ResourceRequestID"), amount: Number(pick(r, "totalAmount", "TotalAmount", 0)) };
};

export const uploadSlip = async (requestId, file) => {
  const form = new FormData();
  form.append("slip", file);
  const r = (await axios.post(`/ResourceStore/Requests/${requestId}/Slip`, form)).data;
  return pick(r, "slipPath", "SlipPath", "");
};

export const getRequests = async () =>
  ((await axios.get("/ResourceStore/Requests")).data || []).map(mapRequest);

export const decideRequest = async (id, status) =>
  (await axios.put(`/ResourceStore/Requests/${id}/Decision`, { Status: status })).data;

// ---- admin: manage resources ----
export const getAllResources = async () =>
  ((await axios.get("/ResourceStore/Resources/All")).data || []).map((r) => ({
    ...mapResource(r),
    isActive: pick(r, "isActive", "IsActive", true),
  }));

// id = null creates a new resource; otherwise updates it. Files are optional when editing.
export const saveResource = async (id, f, onProgress) => {
  const data = new FormData();
  data.append("Title", f.title);
  data.append("Tag", f.tag);
  data.append("Description", f.description);
  data.append("LessonCount", f.lessons || 0);
  data.append("Duration", f.duration);
  data.append("Price", f.price);
  data.append("IncludeForStudents", f.includedForStudents ? "true" : "false");
  data.append("IsActive", f.isActive ? "true" : "false");
  data.append("RemoveThumbnail", f.removeThumbnail ? "true" : "false");
  if (f.file) data.append("File", f.file);
  if (f.thumbnail) data.append("Thumbnail", f.thumbnail);

  const url = id ? `/ResourceStore/Resources/${id}/Update` : "/ResourceStore/Resources";
  await axios.post(url, data, {
    onUploadProgress: (e) => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded * 100) / e.total));
    },
  });
};


const mapFile = (f) => ({
  id: f.fileID ?? f.FileID ?? 0,
  name: f.name ?? f.Name ?? "",
  type: f.fileType ?? f.FileType ?? "",
});

export const getResourceFiles = async (resourceId) => {
  const { data } = await axios.get(`/ResourceStore/Resources/${resourceId}/Files`);
  return (data || []).map(mapFile);
};

export const addResourceFiles = async (resourceId, fileList, onProgress) => {
  const form = new FormData();
  Array.from(fileList).forEach((f) => form.append("files", f));
  const { data } = await axios.post(`/ResourceStore/Resources/${resourceId}/Files`, form, {
    onUploadProgress: (e) =>
      onProgress && e.total && onProgress(Math.round((e.loaded * 100) / e.total)),
  });
  return (data || []).map(mapFile);
};

export const removeResourceFile = async (resourceId, fileId) => {
  const { data } = await axios.post(`/ResourceStore/Resources/${resourceId}/Files/${fileId}/Remove`);
  return (data || []).map(mapFile);
};