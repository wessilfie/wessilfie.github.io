import { Suspense } from "react";
import HomeDesignRouter from "@/components/HomeDesignRouter";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeDesignRouter />
    </Suspense>
  );
}
