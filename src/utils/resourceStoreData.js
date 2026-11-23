// Constants only. All resource data comes from the API.

export const money = (n) => `LKR ${Number(n || 0).toLocaleString("en-US")}`;

// Tailwind needs these class names written out in full
export const GRADIENTS = [
  "from-violet-500 to-indigo-900",
  "from-pink-400 to-fuchsia-900",
  "from-sky-400 to-blue-900",
  "from-amber-400 to-orange-800",
  "from-emerald-400 to-teal-900",
  "from-rose-400 to-red-900",
];

export const FILTERS = ["All", "Cakes", "Cupcakes", "Icing", "Decor"];

// Sample contact details - replace with the academy's real ones
export const ACADEMY_CONTACT = {
  phone: "+94 77 123 4567",
  email: "payments@sweetrcakes.lk",
};