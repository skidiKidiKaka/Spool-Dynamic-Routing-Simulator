import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Bus, MapPin, TrendingDown, Zap, ArrowRight, School, Clock } from "lucide-react";
import HeroAnimation from "@/components/landing/HeroAnimation";
import StatsCard from "@/components/landing/StatsCard";
import LearnMoreModal from "@/components/landing/LearnMoreModal";
import BackgroundMotion from "@/components/landing/BackgroundMotion";

const Index = () => {
  const [isLearnMoreOpen, setIsLearnMoreOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background overflow-hidden relative">
      {/* Background motion */}
      <BackgroundMotion />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-bus-yellow/20 flex items-center justify-center">
              <Bus className="w-5 h-5 text-bus-yellow" />
            </div>
            <span className="text-xl font-semibold text-foreground">Spool</span>
          </div>
          <Link to="/simulator">
            <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
              Open Simulator
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 min-h-screen flex items-center">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-bus-yellow/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <Zap className="w-4 h-4 text-primary" />
                <span className="text-sm text-primary">City-wide School Bus Optimization</span>
              </div>

              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                <span className="text-foreground">Unified</span>
                <br />
                <span className="text-gradient-primary">School Routing</span>
                <br />
                <span className="text-foreground">Simulator</span>
              </h1>

              <p className="text-lg text-muted-foreground max-w-lg">
                Compare traditional school-by-school bus fleets against Spool's 
                city-wide pooled routing system. See the savings in buses, miles, 
                and emissions in real-time.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/simulator">
                  <Button size="lg" className="w-full sm:w-auto glow-cyan bg-primary hover:bg-primary/90 text-primary-foreground">
                    Open Simulator
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-border hover:bg-secondary hover:border-bus-yellow/50"
                  onClick={() => setIsLearnMoreOpen(true)}
                >
                  Learn More
                </Button>
              </div>

              {/* Quick stats - now with 4 metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 pt-8 border-t border-border">
                <StatsCard value="40%" label="Fewer Buses" icon={Bus} delay={0} />
                <StatsCard value="30%" label="Less Distance" icon={MapPin} delay={0.1} />
                <StatsCard value="25%" label="Less Time" icon={Clock} delay={0.2} />
                <StatsCard value="25%" label="CO₂ Reduction" icon={TrendingDown} delay={0.3} />
              </div>
            </motion.div>

            {/* Right: Animation */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <HeroAnimation />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card/50 relative z-10">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">How Spool Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Instead of each school managing its own bus fleet, Spool pools resources 
              across the entire district for optimal efficiency.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: School,
                title: "Multi-School Routing",
                description: "Buses serve multiple schools with overlapping time windows, maximizing utilization.",
                color: "primary"
              },
              {
                icon: MapPin,
                title: "Smart Stop Clustering",
                description: "Students are grouped into efficient pickup stops based on walking distance tiers.",
                color: "bus-yellow"
              },
              {
                icon: TrendingDown,
                title: "Real Savings",
                description: "See side-by-side comparisons of fleet size, distance, time, and emissions.",
                color: "success"
              }
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="glass rounded-2xl p-8 hover:border-primary/50 transition-colors group"
              >
                <div className={`w-14 h-14 rounded-xl bg-${feature.color}/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-7 h-7 text-${feature.color}`} />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="glass rounded-3xl p-12 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-bus-yellow/10" />
            <div className="relative z-10">
              <h2 className="text-4xl font-bold mb-4">Ready to Simulate?</h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Generate a scenario with up to 10,000 students and 100 schools. 
                Compare baseline vs pooled routing in seconds.
              </p>
              <Link to="/simulator">
                <Button size="lg" className="glow-cyan bg-primary hover:bg-primary/90 text-primary-foreground">
                  Launch Simulator
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border relative z-10">
        <div className="container mx-auto px-6 text-center text-muted-foreground text-sm">
          <p>Spool — City-wide School Bus Pooling Simulator</p>
          <p className="mt-2 text-xs">
            A prototype demonstrating multi-school route optimization. Distances are approximated using Haversine formula.
          </p>
        </div>
      </footer>

      {/* Learn More Modal */}
      <LearnMoreModal isOpen={isLearnMoreOpen} onClose={() => setIsLearnMoreOpen(false)} />
    </div>
  );
};

export default Index;
