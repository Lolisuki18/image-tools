"use client";

import { useEffect } from "react";
import { registerServiceWorker } from "@/lib/registerServiceWorker";

export default function RegisterServiceWorker() {
  useEffect(() => {
    registerServiceWorker();
  }, []);

  return null;
}
