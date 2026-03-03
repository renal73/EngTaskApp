"use client";

import { motion } from "framer-motion";

interface BlurTextProps {
    text: string;
    className?: string;
    delay?: number;
    duration?: number;
    once?: boolean;
}

export default function BlurText({
    text,
    className = "",
    delay = 0,
    duration = 0.8,
    once = true,
}: BlurTextProps) {
    return (
        <motion.span
            className={className}
            initial={{ opacity: 0, filter: "blur(12px)" }}
            whileInView={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration, delay, ease: "easeOut" }}
            viewport={{ once }}
        >
            {text}
        </motion.span>
    );
}
