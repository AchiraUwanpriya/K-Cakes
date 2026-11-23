import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useResourceStore } from "../../contexts/ResourceStoreContext";
import { apiError } from "../../services/resourceStoreService";

const input =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white";

const VisitorAuth = () => {
  const navigate = useNavigate();
  const { signUpVisitor, logInVisitor } = useResourceStore();
  const [mode, setMode] = useState("signup");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "signup") await signUpVisitor(form);
      else await logInVisitor(form.email, form.password);
      navigate("/resources");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-5 flex rounded-lg bg-gray-100 p-1 dark:bg-gray-700">
          {[["signup", "Create account"], ["login", "Log in"]].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => { setMode(k); setError(""); }}
              className={`flex-1 rounded-md py-2 text-sm font-medium ${
                mode === k ? "bg-white text-rose-600 shadow dark:bg-gray-800" : "text-gray-600 dark:text-gray-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          {mode === "signup" ? "Visitor sign up" : "Visitor log in"}
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {mode === "signup"
            ? "Create an account to buy and open learning resources. You will get a Visitor ID."
            : "Welcome back. Log in to see your resources."}
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          {mode === "signup" && (
            <>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Full name
                <input required className={input} value={form.name} onChange={set("name")} />
              </label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Phone
                <input required className={input} value={form.phone} onChange={set("phone")} />
              </label>
            </>
          )}
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Email
            <input required type="email" className={input} value={form.email} onChange={set("email")} />
          </label>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Password
            <input required type="password" minLength={6} className={input} value={form.password} onChange={set("password")} />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            disabled={busy}
            className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {busy ? "Please wait..." : mode === "signup" ? "Create account" : "Log in"}
          </button>
        </form>

        <div className="mt-5 rounded-lg bg-rose-50 p-3 text-sm text-gray-700 dark:bg-gray-700/50 dark:text-gray-300">
          Already an academy student?{" "}
          <Link to="/login" className="font-semibold text-rose-600 underline">
            Use the student login
          </Link>
          . Your account already works here.
        </div>
      </div>
    </div>
  );
};

export default VisitorAuth;