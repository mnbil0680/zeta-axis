"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/components/cart/CartProvider";

/** Clears the browser cart once the order has been placed successfully. */
export function ClearCartOnMount() {
  const { hydrated, clear } = useCart();
  const cleared = useRef(false);

  useEffect(() => {
    if (!hydrated || cleared.current) return;
    cleared.current = true;
    clear();
  }, [hydrated, clear]);

  return null;
}
