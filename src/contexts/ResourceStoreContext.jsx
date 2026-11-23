import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAuth } from "./AuthContext";
import * as api from "../services/resourceStoreService";

const ResourceStoreContext = createContext(null);

export const ResourceStoreProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [visitor, setVisitor] = useLocalStorage("resourceVisitor", null); // logged-in visitor
  const [cart, setCart] = useLocalStorage("resourceCart", []); // resource ids
  const [resources, setResources] = useState([]);
  const [access, setAccess] = useState({}); // { resourceId: "pending" | "approved" }
  const [loading, setLoading] = useState(true);

  // Who is buying: a logged-in student, or a logged-in visitor
  const buyer = useMemo(() => {
    if (isAuthenticated && user?.userType === "student" && user?.userID) {
      return { type: "Student", numericId: user.userID, id: `S-${user.userID}` };
    }
    if (visitor?.visitorID) {
      return { type: "Visitor", numericId: visitor.visitorID, id: `V-${visitor.visitorID}`, name: visitor.fullName };
    }
    return null;
  }, [isAuthenticated, user, visitor]);

  const loadResources = useCallback(async () => {
    try {
      setResources(await api.getResources());
    } catch (e) {
      setResources([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAccess = useCallback(async () => {
    if (!buyer) {
      setAccess({});
      return;
    }
    try {
      setAccess(await api.getAccess(buyer.type, buyer.numericId));
    } catch (e) {
      setAccess({});
    }
  }, [buyer]);

  useEffect(() => { loadResources(); }, [loadResources]);
  useEffect(() => { refreshAccess(); }, [refreshAccess]);

  // null | "pending" | "owned"
  const statusOf = (resourceId) => {
    const s = access[resourceId];
    return s === "approved" ? "owned" : s === "pending" ? "pending" : null;
  };

  const toggleCart = (id) =>
    setCart((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  // Returns { id, amount } of the new request
  const requestToBuy = async () => {
    const created = await api.createRequest(buyer.type, buyer.numericId, cart);
    setCart([]);
    await refreshAccess();
    return created;
  };

  const signUpVisitor = async (form) => {
    const v = await api.registerVisitor(form);
    setVisitor(v);
  };

  const logInVisitor = async (email, password) => {
    const v = await api.loginVisitor(email, password);
    setVisitor(v);
  };

  const logoutVisitor = () => {
    setVisitor(null);
    setCart([]);
    setAccess({});
  };

  const value = {
    buyer, resources, loading, cart, statusOf,
    toggleCart, requestToBuy, signUpVisitor, logInVisitor, logoutVisitor,
  };

  return <ResourceStoreContext.Provider value={value}>{children}</ResourceStoreContext.Provider>;
};

export const useResourceStore = () => {
  const ctx = useContext(ResourceStoreContext);
  if (!ctx) throw new Error("useResourceStore must be used inside ResourceStoreProvider");
  return ctx;
};