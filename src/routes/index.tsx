import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Reader } from "@/components/reader";
import { useReading } from "@/lib/store";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  useEffect(() => {
    void useReading.persist.rehydrate();
  }, []);
  return <Reader />;
}
