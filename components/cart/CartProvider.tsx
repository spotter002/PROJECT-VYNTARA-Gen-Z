"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  price: number;
  image: string;
  size?: string | null;
  color?: string | null;
  qty: number;
  customizationNote?: string;
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  isOpen: boolean;
  count: number;
  subtotal: number;
  pulse: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "qty">, qty?: number, openDrawer?: boolean) => void;
  removeItem: (productId: string, variantId: string | null) => void;
  setQty: (productId: string, variantId: string | null, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "vyntara:cart:v1";
const MAX_QTY = 100;

function sameLine(a: CartItem, productId: string, variantId: string | null) {
  return a.productId === productId && (a.variantId ?? null) === (variantId ?? null);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(
            parsed.filter(
              (item) =>
                item &&
                typeof item.productId === "string" &&
                Number.isFinite(item.price) &&
                Number.isInteger(item.qty) &&
                item.qty > 0
            )
          );
        }
      }
    } catch {
      // corrupt storage — start clean
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage may be full/blocked; cart still works in memory
    }
  }, [items, hydrated]);

  const addItem = useCallback(
    (item: Omit<CartItem, "qty">, qty = 1, openDrawer = true) => {
      setItems((current) => {
        const existing = current.find((line) =>
          sameLine(line, item.productId, item.variantId)
        );
        if (existing) {
          return current.map((line) =>
            line === existing
              ? { ...line, qty: Math.min(MAX_QTY, line.qty + qty) }
              : line
          );
        }
        return [...current, { ...item, qty: Math.min(MAX_QTY, Math.max(1, qty)) }];
      });
      setPulse((value) => value + 1);
      if (openDrawer) setIsOpen(true);
    },
    []
  );

  const removeItem = useCallback((productId: string, variantId: string | null) => {
    setItems((current) => current.filter((line) => !sameLine(line, productId, variantId)));
  }, []);

  const setQty = useCallback(
    (productId: string, variantId: string | null, qty: number) => {
      if (qty <= 0) {
        setItems((current) => current.filter((line) => !sameLine(line, productId, variantId)));
        return;
      }
      setItems((current) =>
        current.map((line) =>
          sameLine(line, productId, variantId)
            ? { ...line, qty: Math.min(MAX_QTY, Math.floor(qty)) }
            : line
        )
      );
    },
    []
  );

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    return {
      items,
      hydrated,
      isOpen,
      count,
      subtotal,
      pulse,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      removeItem,
      setQty,
      clear: () => setItems([]),
    };
  }, [items, hydrated, isOpen, pulse, addItem, removeItem, setQty]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
