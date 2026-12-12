import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api";

const AccountContext = createContext(null);

// Holds the signed-in user and their cart, shared by the navbar and the pages.
export function AccountProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [ready, setReady] = useState(false);

  const loadCart = useCallback(async () => {
    try {
      setCart(await api("/cart"));
    } catch {
      setCart([]);
    }
  }, []);

  useEffect(() => {
    api("/validuser")
      .then(async me => {
        setUser(me);
        await loadCart();
      })
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, [loadCart]);

  const login = useCallback(
    async (email, password) => {
      setUser(await api("/login", { method: "POST", body: { email, password } }));
      await loadCart();
    },
    [loadCart]
  );

  const logout = useCallback(async () => {
    await api("/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setCart([]);
  }, []);

  const addToCart = useCallback(async id => {
    setCart(await api(`/cart/${id}`, { method: "POST" }));
  }, []);

  const removeFromCart = useCallback(async id => {
    setCart(await api(`/cart/${id}`, { method: "DELETE" }));
  }, []);

  const value = useMemo(() => {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price.cost * item.qty, 0);
    return { user, cart, count, subtotal, ready, login, logout, addToCart, removeFromCart, loadCart };
  }, [user, cart, ready, login, logout, addToCart, removeFromCart, loadCart]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  return useContext(AccountContext);
}
