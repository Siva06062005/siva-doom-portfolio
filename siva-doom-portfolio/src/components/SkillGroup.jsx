import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";

export default function SkillGroup({ group, index }) {
  const { theme } = useTheme();

  return (
    <motion.article
      className="panel skill-group"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ delay: index * 0.05, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{
        y: -4,
        boxShadow: "0 16px 50px rgba(57, 230, 139, 0.1)",
        borderColor: "rgba(57, 230, 139, 0.32)",
      }}
      exit={{ opacity: 0, scale: 0.94, y: -10 }}
    >
      {/* Animated panel line: GPU scaleX from 0 to 1 */}
      <motion.div
        className="panel-line"
        style={{ width: "55px", transformOrigin: "left" }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.08 + index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      />

      <h3>
        {theme === "doom" ? `> ${group.title}` : group.title}
      </h3>

      <div className="chips">
        {group.items.map((item) => (
          <span className="chip" key={item}>
            {item}
          </span>
        ))}
      </div>
    </motion.article>
  );
}