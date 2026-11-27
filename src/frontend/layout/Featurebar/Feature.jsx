import { Calendar, Globe, Diamond } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function FeaturesSection() {
  const navigate = useNavigate();
  const features = [
    {
      title: "Pre Booking",
      icon: Calendar,
      link: "/appointment",
    },
    {
      title: "Online Booking",
      icon: Globe,
      link: "/appointment",
    },
    {
      title: "Luxury Service",
      icon: Diamond,
      link: "",
    },
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.25,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 40,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: "easeOut",
      },
    },
  };

  return (
    <div className="relative w-full py-3 px-5 bg-[#00CED1]">
      {/* Background Overlay */}
      {/* <div className="absolute inset-0 bg-black/50 pointer-events-none" /> */}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        className="relative z-10 max-w-6xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10"
        style={{ fontFamily: "var(--font-heading--family)" }}
      >
        {features.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={index}
              variants={itemVariants}
              className="flex flex-col items-start md:items-center"
            >
              <div
                className="flex items-center gap-4 group cursor-pointer"
                onClick={() => navigate(item.link)}
              >
                <motion.div
                  whileHover={{ scale: 1.15, rotate: 8 }}
                  transition={{ duration: 0.3 }}
                  className="
      w-12 h-12 rounded-full
      border-2 border-white
      flex items-center justify-center
      text-white
      transition-all duration-300
    "
                >
                  <Icon size={28} className="text-current" />
                </motion.div>

                <h3
                  className="
      text-xl sm:text-xl lg:text-2xl
      font-semibold text-white
      transition-colors duration-300
      group-hover:text-white
    "
                >
                  {item.title}
                </h3>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
