"use client";

import { motion } from "framer-motion";

interface GradientTextProps {
    text: string;
    className?: string;
    from?: string;
    via?: string;
    to?: string;
    animate?: boolean;
    duration?: number;
}

export default function GradientText({
    text,
    className = "",
    from = "#3b82f6",
    via = "#8b5cf6",
    to = "#06b6d4",
    animate = true,
    duration = 4,
}: GradientTextProps) {
    return (
        <motion.span
            className={`bg-clip-text text-transparent ${className}`}
            style={{
                backgroundImage: `linear-gradient(90deg, ${from}, ${via}, ${to}, ${from})`,
                backgroundSize: animate ? "200% 100%" : "100% 100%",
            }}
            animate={
                animate
                    ? { backgroundPosition: ["0% center", "200% center"] }
                    : undefined
            }
            transition={
                animate
                    ? { duration, repeat: Infinity, ease: "linear" }
                    : undefined
            }
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
        >
            {text}
        </motion.span>
    );
}
