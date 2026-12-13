"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const Desk = dynamic(() => import("./TimerDesk"), { ssr:false });

// The root layout survives App Router navigation. Load the desk on first
// visit, then keep the same instance until this document closes.
export default function TimerHost() {
  const path = usePathname();
  const [loaded,setLoaded] = useState(false);
  useEffect(() => {
    if (loaded || path?.replace(/\/$/,"") !== "/study-timer") return;
    const id = window.setTimeout(() => setLoaded(true),0);
    return () => window.clearTimeout(id);
  },[path,loaded]);
  return loaded ? <Desk/> : null;
}
