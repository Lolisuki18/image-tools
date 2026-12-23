"use client";

import { useEffect } from "react";
import { deleteExpiredDrafts } from "@/lib/draft";
import { registerServiceWorker } from "@/lib/registerServiceWorker";

export default function RegisterServiceWorker() {
  useEffect(() => {
    registerServiceWorker();
    deleteExpiredDrafts();
  }, []);

  return null;
}
