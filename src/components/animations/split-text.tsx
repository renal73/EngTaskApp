"use client";

import { useMemo } from "react";
import { motion, type Variants, type Easing } from "framer-motion";

interface SplitTextProps {
    text: string;
    className?: string;
    delay?: number;
    duration?: number;
    ease?: Easing;
    splitBy?: "characters" | "words";
    once?: boolean;
}

export default function SplitText({
    text,
    className = "",
    delay = 0.05,
    duration = 0.5,
    ease = "easeOut",
    splitBy = "characters",
    once = true,
}: SplitTextProps) {
    const segments = useMemo(() => {
        if (splitBy === "words") return text.split(" ");
        return text.split("");
    }, [text, splitBy]);

    const container: Variants = {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: delay,
            },
        },
    };

    const child: Variants = {
        hidden: {
            opacity: 0,
            y: 20,
            filter: "blur(4px)",
        },
        visible: {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            transition: {
                duration,
                ease,
            },
        },
    };

    return (
        <motion.span
            className={`inline-flex flex-wrap ${className}`}
            variants={container}
            initial="hidden"
            whileInView="visible"
            viewport={{ once }}
        >
            {segments.map((segment, i) => (
                <motion.span key={i} variants={child} className="inline-block">
                    {segment === " " ? "\u00A0" : segment}
                    {splitBy === "words" && i < segments.length - 1 ? "\u00A0" : ""}
                </motion.span>
            ))}
        </motion.span>
    );
}
