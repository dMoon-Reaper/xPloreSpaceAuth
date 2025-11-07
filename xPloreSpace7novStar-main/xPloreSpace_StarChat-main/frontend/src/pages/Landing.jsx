import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Rocket, Star, Sparkles, Award, Users, BookOpen, Globe, Moon, Zap, TrendingUp, Heart } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const features = [
    {
      icon: BookOpen,
      title: 'Space + Culture + Education',
      description: 'An Odisha-born EdTech platform merging space science with cultural legacy',
      gradient: 'from-cyan-400 to-blue-500',
    },
    {
      icon: Zap,
      title: 'Gamified Learning',
      description: 'Time-based rewards (OSP Points) make learning fun and engaging',
      gradient: 'from-orange-400 to-pink-500',
    },
    {
      icon: Users,
      title: 'Designed for Ages 4-14',
      description: 'Aligned with child psychology for optimal learning',
      gradient: 'from-purple-400 to-indigo-500',
    },
    {
      icon: Globe,
      title: 'Cultural Awareness',
      description: 'Combines space science with Odisha\'s indigenous art',
      gradient: 'from-green-400 to-cyan-500',
    },
  ];

  const problems = [
    'Traditional education is often text-heavy and non-interactive',
    'Lack of STEM + culture-based digital tools for Indian children',
    'Existing quiz apps are generic, not aligned with child psychology',
    'Kids\' screen time lacks educational depth and regional relevance',
  ];

  const innovations = [
    {
      icon: Star,
      text: 'Combines space science learning with Odisha\'s indigenous art',
    },
    {
      icon: Award,
      text: 'Gamified learning with time-based rewards (OSP Points)',
    },
    {
      icon: Heart,
      text: 'Promotes learning through play – not rote memorization',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#16213e] to-[#0f3460] overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute top-20 left-10 text-[#FFD166] opacity-30"
        >
          <Star size={40} />
        </motion.div>
        <motion.div
          animate={{
            y: [0, -30, 0],
            opacity: [0.4, 0.8, 0.4],
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-40 right-20 text-[#A5D8FF] opacity-40"
        >
          <Sparkles size={32} />
        </motion.div>
        <motion.div
          animate={{
            x: [0, 50, 0],
            rotate: [0, 90, 0],
          }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute bottom-20 left-20 text-[#6DCFF6] opacity-50"
        >
          <Moon size={48} />
        </motion.div>
        <motion.div
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute bottom-40 right-40 text-[#F4976C] opacity-40"
        >
          <Star size={36} />
        </motion.div>
      </div>

      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 px-6 py-6"
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 cursor-pointer"
          >
            <img src="/xplorespace-logo.png" alt="xPloreSpace" className="h-12 w-12 rounded-full" />
            <div>
              <h1 className="font-poppins font-bold text-2xl text-white">xPloreSpace</h1>
              <p className="font-inter text-xs text-[#A5D8FF]">Learn, Explore and Earn!</p>
            </div>
          </motion.div>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 10px 40px rgba(109, 207, 246, 0.4)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/auth')}
            data-testid="header-auth-button"
            className="bg-gradient-to-r from-[#6DCFF6] to-[#F4976C] text-white font-poppins font-bold px-8 py-3 rounded-full hover:shadow-xl transition-all duration-300"
          >
            Get Started
          </motion.button>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, ease: 'backOut' }}
            style={{ opacity, scale }}
            className="mb-8"
          >
            <motion.div
              animate={{
                y: [0, -20, 0],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-block"
            >
              <div className="bg-gradient-to-br from-[#6DCFF6] to-[#F4976C] p-6 rounded-full mb-6 inline-block">
                <Rocket className="text-white" size={80} />
              </div>
            </motion.div>
          </motion.div>

          <motion.h2
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="font-poppins font-bold text-5xl md:text-7xl text-white mb-6 leading-tight"
          >
            Igniting Young Minds Through
            <br />
            <span className="bg-gradient-to-r from-[#6DCFF6] via-[#A5D8FF] to-[#F4976C] bg-clip-text text-transparent">
              Space and Culture
            </span>
          </motion.h2>

          <motion.p
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="font-inter text-xl md:text-2xl text-[#A5D8FF] mb-12 max-w-3xl mx-auto"
          >
            A Child-Oriented Educational Platform Integrating Space Science & Odisha's Heritage
          </motion.p>

          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="flex flex-wrap justify-center gap-6"
          >
            <motion.button
              whileHover={{ scale: 1.1, boxShadow: '0 20px 60px rgba(109, 207, 246, 0.5)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/auth')}
              data-testid="hero-get-started-button"
              className="bg-gradient-to-r from-[#6DCFF6] to-[#F4976C] text-white font-poppins font-bold text-lg px-12 py-5 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300"
            >
              🚀 Start Your Journey
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, borderColor: '#6DCFF6' }}
              whileTap={{ scale: 0.95 }}
              className="border-2 border-[#A5D8FF] text-white font-poppins font-semibold text-lg px-12 py-5 rounded-full hover:bg-[#A5D8FF]/10 transition-all duration-300"
              onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
            >
              Learn More
            </motion.button>
          </motion.div>

          {/* Floating Stats */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
          >
            {[
              { icon: Users, label: 'Ages 4-14', value: 'Designed for Kids' },
              { icon: BookOpen, label: 'Interactive', value: 'Fun Quizzes' },
              { icon: TrendingUp, label: 'Gamified', value: 'Earn OSP Points' },
            ].map((stat, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05, y: -5 }}
                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 text-center"
              >
                <stat.icon className="mx-auto mb-3 text-[#6DCFF6]" size={40} />
                <p className="font-poppins font-bold text-2xl text-white mb-1">{stat.value}</p>
                <p className="font-inter text-sm text-[#A5D8FF]">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 px-6 py-20 bg-white/5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h3 className="font-poppins font-bold text-4xl md:text-5xl text-white mb-4">
              Why xPloreSpace?
            </h3>
            <p className="font-inter text-lg text-[#A5D8FF] max-w-2xl mx-auto">
              Fun quizzes, animations, voice narration, and achievements that promote curiosity, learning, and cultural awareness
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.8 }}
                whileHover={{ scale: 1.05, y: -10 }}
                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl p-8 hover:shadow-2xl transition-all duration-300"
              >
                <div className={`bg-gradient-to-br ${feature.gradient} p-4 rounded-2xl inline-block mb-6`}>
                  <feature.icon className="text-white" size={48} />
                </div>
                <h4 className="font-poppins font-bold text-2xl text-white mb-3">
                  {feature.title}
                </h4>
                <p className="font-inter text-[#A5D8FF] leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h3 className="font-poppins font-bold text-4xl md:text-5xl text-white mb-4">
              The Problem We're Solving
            </h3>
            <p className="font-inter text-lg text-[#A5D8FF] max-w-2xl mx-auto">
              Traditional education needs a transformation
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {problems.map((problem, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.6 }}
                whileHover={{ scale: 1.02 }}
                className="bg-gradient-to-br from-red-500/20 to-orange-500/20 backdrop-blur-lg border-l-4 border-[#F4976C] rounded-xl p-6"
              >
                <p className="font-inter text-white text-lg">{problem}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Innovation Section */}
      <section className="relative z-10 px-6 py-20 bg-white/5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h3 className="font-poppins font-bold text-4xl md:text-5xl text-white mb-4">
              Our Innovation
            </h3>
            <p className="font-inter text-lg text-[#A5D8FF] max-w-2xl mx-auto">
              A unique blend of space science, culture, and gamified learning
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {innovations.map((innovation, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.8 }}
                whileHover={{ y: -10, boxShadow: '0 25px 50px rgba(109, 207, 246, 0.3)' }}
                className="bg-gradient-to-br from-[#6DCFF6]/20 to-[#F4976C]/20 backdrop-blur-lg border border-[#6DCFF6]/30 rounded-3xl p-8 text-center"
              >
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  className="mb-6"
                >
                  <innovation.icon className="text-[#6DCFF6] mx-auto" size={64} />
                </motion.div>
                <p className="font-inter text-white text-lg leading-relaxed">
                  {innovation.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Presentation Section */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h3 className="font-poppins font-bold text-4xl md:text-5xl text-white mb-4">
              Learn More About Our Mission
            </h3>
            <p className="font-inter text-lg text-[#A5D8FF]">
              Explore our complete presentation
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-5xl mx-auto bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl p-4 shadow-2xl"
          >
            <div style={{ position: 'relative', width: '100%', height: 0, paddingTop: '56.25%', paddingBottom: 0, boxShadow: '0 2px 8px 0 rgba(63,69,81,0.16)', overflow: 'hidden', borderRadius: '16px', willChange: 'transform' }}>
              <iframe
                loading="lazy"
                style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, border: 'none', padding: 0, margin: 0 }}
                src="https://www.canva.com/design/DAG26OCm51w/dAkA4YZn-EdrPEyxxHSXWg/view?embed"
                allowFullScreen
                allow="fullscreen"
              ></iframe>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto bg-gradient-to-br from-[#6DCFF6] to-[#F4976C] rounded-3xl p-12 text-center shadow-2xl"
        >
          <motion.div
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Rocket className="text-white mx-auto mb-6" size={80} />
          </motion.div>
          <h3 className="font-poppins font-bold text-4xl md:text-5xl text-white mb-6">
            Ready to Start Your Space Adventure?
          </h3>
          <p className="font-inter text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of young explorers learning through play and earning rewards!
          </p>
          <motion.button
            whileHover={{ scale: 1.1, boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/auth')}
            data-testid="cta-get-started-button"
            className="bg-white text-[#16213e] font-poppins font-bold text-xl px-16 py-6 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            Launch Now! 🚀
          </motion.button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-12 bg-black/30 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <img src="/xplorespace-logo.png" alt="xPloreSpace" className="h-10 w-10 rounded-full" />
            <div>
              <h4 className="font-poppins font-bold text-xl text-white">xPloreSpace</h4>
              <p className="font-inter text-xs text-[#A5D8FF]">Learn, Explore and Earn!</p>
            </div>
          </div>
          <p className="font-inter text-[#A5D8FF] mb-4">
            A safe space for young explorers aged 4-14 years
          </p>
          <p className="font-inter text-sm text-[#A5D8FF] mb-2">
            Contact us: <a href="mailto:info.xplorespace@gmail.com" className="text-white hover:underline">info.xplorespace@gmail.com</a>
          </p>
          <p className="font-inter text-sm text-white/60">
            © 2024 xPloreSpace. Igniting Young Minds Through Space and Culture.
          </p>
        </div>
      </footer>
    </div>
  );
}
