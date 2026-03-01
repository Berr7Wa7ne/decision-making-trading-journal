import { motion } from "framer-motion";

export function AnimatedEnvelope() {
  return (
    <div className="relative mx-auto h-20 w-20">
      <svg viewBox="0 0 80 80" className="h-full w-full">
        {/* Envelope body */}
        <motion.rect
          x="10" y="28" width="60" height="40" rx="4"
          fill="none" stroke="hsl(239, 84%, 67%)" strokeWidth="2"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 0.8 }}
        />
        {/* Flap opening */}
        <motion.path
          d="M10 28 L40 50 L70 28"
          fill="none" stroke="hsl(239, 84%, 67%)" strokeWidth="2"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        />
        {/* Paper rising */}
        <motion.rect
          x="22" y="20" width="36" height="30" rx="2"
          fill="hsl(217, 33%, 22%)" stroke="hsl(239, 84%, 67%)" strokeWidth="1.5"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 16, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        />
        {/* Lines on paper */}
        <motion.line x1="28" y1="28" x2="52" y2="28" stroke="hsl(239, 84%, 67%)" strokeWidth="1" strokeOpacity="0.5"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} />
        <motion.line x1="28" y1="34" x2="46" y2="34" stroke="hsl(239, 84%, 67%)" strokeWidth="1" strokeOpacity="0.5"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} />
      </svg>
    </div>
  );
}

export function AnimatedLockEmail() {
  return (
    <div className="relative mx-auto h-20 w-20">
      <svg viewBox="0 0 80 80" className="h-full w-full">
        {/* Lock body */}
        <motion.rect x="22" y="35" width="36" height="30" rx="4"
          fill="none" stroke="hsl(239, 84%, 67%)" strokeWidth="2"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }}
        />
        {/* Lock shackle */}
        <motion.path d="M30 35 V26 A10 10 0 0 1 50 26 V35"
          fill="none" stroke="hsl(239, 84%, 67%)" strokeWidth="2"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.3 }}
        />
        {/* Orbiting envelope */}
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "40px 42px" }}
        >
          <rect x="56" y="38" width="14" height="10" rx="2" fill="none"
            stroke="hsl(239, 84%, 67%)" strokeWidth="1.5" />
          <path d="M56 38 L63 44 L70 38" fill="none"
            stroke="hsl(239, 84%, 67%)" strokeWidth="1" />
        </motion.g>
      </svg>
    </div>
  );
}

export function AnimatedShieldCheck() {
  return (
    <div className="relative mx-auto h-20 w-20">
      <svg viewBox="0 0 80 80" className="h-full w-full">
        <motion.path
          d="M40 8 L65 22 V42 C65 58 52 68 40 72 C28 68 15 58 15 42 V22 Z"
          fill="none" stroke="hsl(160, 84%, 39%)" strokeWidth="2.5"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 1 }}
        />
        <motion.path
          d="M28 42 L36 50 L54 32"
          fill="none" stroke="hsl(160, 84%, 39%)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
        />
      </svg>
    </div>
  );
}

export function EquityCurve() {
  return (
    <div className="relative mx-auto h-12 w-full overflow-hidden opacity-20">
      <svg viewBox="0 0 400 60" className="h-full w-full" preserveAspectRatio="none">
        <motion.path
          d="M0 50 Q40 45 80 40 Q120 30 160 35 Q200 25 240 20 Q280 22 320 15 Q360 10 400 8"
          fill="none" stroke="hsl(239, 84%, 67%)" strokeWidth="2"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 1 }}
        />
      </svg>
    </div>
  );
}
