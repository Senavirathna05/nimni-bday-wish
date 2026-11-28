import { motion } from "framer-motion";

export function SectionHeading({ eyebrow, title, light }: { eyebrow: string; title: string; light?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-3xl text-center"
    >
      <p className={`font-script text-3xl sm:text-4xl ${light ? "text-soft-pink" : "text-rose-deep"}`}>{eyebrow}</p>
      <h2 className={`mt-2 text-4xl font-medium leading-tight sm:text-6xl ${light ? "text-night-foreground" : "text-foreground"}`}>
        {title}
      </h2>
      <div className="mx-auto mt-6 flex items-center justify-center gap-3">
        <span className="h-px w-12 bg-rose" />
        <span className="text-rose-deep">♡</span>
        <span className="h-px w-12 bg-rose" />
      </div>
    </motion.div>
  );
}
