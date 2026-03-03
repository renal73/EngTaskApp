"use client";

import { type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface AnimatedListProps {
    children: ReactNode[];
    className?: string;
    delay?: number;
}

export default function AnimatedList({
    children,
    className = "",
    delay = 0.08,
}: AnimatedListProps) {
    return (
        <div className={className}>
            <AnimatePresence mode="popLayout">
                {children.map((child, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{
                            duration: 0.35,
                            delay: i * delay,
                            ease: [0.25, 0.1, 0.25, 1],
                        }}
                    >
                        {child}
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
