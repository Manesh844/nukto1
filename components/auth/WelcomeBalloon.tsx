"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface Props {
  name: string;
  onDone: () => void;
  durationMs?: number;
}

export default function WelcomeBalloon({ name, onDone, durationMs = 2800 }: Props) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setShow(false);
      setTimeout(onDone, 400); // allow exit animation
    }, durationMs);
    return () => clearTimeout(t);
  }, [durationMs, onDone]);

  // simple confetti
  const confetti = Array.from({ length: 32 });

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] grid place-items-center"
          style={{ background: "color-mix(in srgb, var(--bg-page) 80%, transparent)", backdropFilter: "blur(16px)" }}
        >
          {/* Confetti */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {confetti.map((_, i) => {
              const colors = ["#10B981", "#F59E0B", "#8b5cf6", "#3b82f6", "#ef4444", "#ec4899"];
              const c = colors[i % colors.length];
              const left = Math.random() * 100;
              const delay = Math.random() * 0.6;
              const dur = 2.2 + Math.random() * 1.2;
              const size = 6 + Math.random() * 8;
              return (
                <span
                  key={i}
                  style={{
                    position: "absolute",
                    top: -20,
                    left: left + "%",
                    width: size, height: size,
                    background: c,
                    borderRadius: i % 2 ? "50%" : "2px",
                    animation: `confettiFall ${dur}s linear ${delay}s forwards`,
                  }}
                />
              );
            })}
          </div>

          <motion.div
            initial={{ scale: 0.3, opacity: 0, y: 30, rotateY: 180 }}
            animate={{ scale: 1, opacity: 1, y: 0, rotateY: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -20 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="relative rounded-3xl px-10 py-8 text-center max-w-sm mx-4 shadow-2xl"
            style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="text-6xl mb-3"
            >
              🎉
            </motion.div>
            <div className="inline-flex items-center gap-2 mb-2">
              <CheckCircle2 size={20} className="text-emerald-brand" />
              <span className="text-xs uppercase tracking-wider text-emerald-brand font-bold">Logged in</span>
            </div>
            <h2 className="text-3xl font-extrabold mb-1">Welcome, {name.split(" ")[0]}!</h2>
            <p className="text-sm text-ink-secondary">Taking you to your dashboard…</p>
            <div className="mt-4 h-1 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: durationMs / 1000, ease: "linear" }}
                className="h-full"
                style={{ background: "var(--emerald)" }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
