"use client";

import { type ReactNode } from "react";
import { motion, type Variants } from "framer-motion";

type Direction = "up" | "down" | "left" | "right";

interface AnimatedContentProps {
    children: ReactNode;
    className?: string;
    direction?: Direction;
    delay?: number;
    duration?: number;
    distance?: number;
    once?: boolean;
    scale?: number;
}

export default function AnimatedContent({
    children,
    className = "",
    direction = "up",
    delay = 0,
    duration = 0.5,
    distance = 30,
    once = true,
    scale = 1,
}: AnimatedContentProps) {
    const getInitial = () => {
        switch (direction) {
            case "up":
                return { opacity: 0, y: distance, scale };
            case "down":
                return { opacity: 0, y: -distance, scale };
            case "left":
                return { opacity: 0, x: distance, scale };
            case "right":
                return { opacity: 0, x: -distance, scale };
        }
    };

    return (
        <motion.div
            className={className}
            initial={getInitial()}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            transition={{
                duration,
                delay,
                ease: [0.25, 0.1, 0.25, 1],
            }}
            viewport={{ once, margin: "-50px" }}
        >
            {children}
        </motion.div>
    );
}
