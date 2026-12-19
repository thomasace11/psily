"use client";

import dynamic from "next/dynamic";

const Snowfall = dynamic(() => import("./Snowfall"), {
  ssr: false,
});

export default function SnowfallWrapper() {
  return <Snowfall />;
}
