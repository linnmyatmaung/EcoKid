import { createFileRoute, Link } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";

const CameraScanner = lazy(() => import("@/components/CameraScanner"));

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { title: "Scan an Item — EcoKid" },
      {
        name: "description",
        content:
          "Point your camera at an object or animal and let EcoKid identify it with AI.",
      },
      { property: "og:title", content: "Scan an Item — EcoKid" },
      {
        property: "og:description",
        content: "AI-powered scanning for young STEM explorers.",
      },
    ],
  }),
  component: ScanPage,
});

function Loading() {
  return (
    <div className="surface flex aspect-3/4 flex-col items-center justify-center gap-4">
      <motion.span
        className="text-5xl"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        📷
      </motion.span>
      <p className="animate-pulse font-bold text-muted-foreground">Warming up the camera…</p>
    </div>
  );
}

function ScanPage() {
  return (
    <main className="bg-eco-gradient min-h-screen px-5 pb-28 pt-8">
      <div className="mx-auto max-w-md space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-primary">
            <ArrowLeft className="size-4" /> Home
          </Link>
          <div className="w-16" /> {/* spacer */}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <ClientOnly fallback={<Loading />}>
            <Suspense fallback={<Loading />}>
              <CameraScanner />
            </Suspense>
          </ClientOnly>
        </motion.div>
      </div>
    </main>
  );
}
