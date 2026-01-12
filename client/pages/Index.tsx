import { Link } from "react-router-dom";
import { ArrowRight, Leaf, Heart, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      {/* Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-foreground">Amiy Naturals</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#benefits" className="text-sm text-muted-foreground hover:text-foreground transition">Benefits</a>
            <a href="#products" className="text-sm text-muted-foreground hover:text-foreground transition">Products</a>
            <a href="#about" className="text-sm text-muted-foreground hover:text-foreground transition">About</a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6">
              <div className="inline-block">
                <span className="px-4 py-2 bg-secondary/40 text-primary text-sm font-semibold rounded-full">
                  Ancient Wisdom × Modern Care
                </span>
              </div>
              
              <h1 className="text-5xl sm:text-6xl font-bold text-foreground leading-tight">
                Your Personal 
                <span className="text-primary"> Ayurveda</span>
                <br />
                Care Companion
              </h1>
              
              <p className="text-lg text-muted-foreground max-w-lg">
                Welcome to <span className="font-semibold text-foreground">Amiy Naturals AI Care Assistant</span> — your friendly, science-backed guide to wellness through Ayurveda. Ask anything about your health, digestion, stress, or skin. We're here to educate and support.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link
                  to="/chat"
                  className={cn(
                    "inline-flex items-center justify-center gap-2 px-8 py-4",
                    "bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg",
                    "transition-all duration-200 shadow-lg hover:shadow-xl",
                    "group"
                  )}
                >
                  Start Chatting Now
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                
                <button
                  className={cn(
                    "inline-flex items-center justify-center gap-2 px-8 py-4",
                    "border-2 border-primary text-primary hover:bg-primary/5 font-semibold rounded-lg",
                    "transition-all duration-200"
                  )}
                >
                  Learn More
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center gap-6 pt-4">
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-primary">10k+</span>
                  <span className="text-sm text-muted-foreground">Conversations</span>
                </div>
                <div className="w-px h-12 bg-border"></div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-primary">4.9★</span>
                  <span className="text-sm text-muted-foreground">User Satisfaction</span>
                </div>
              </div>
            </div>

            {/* Right Illustration */}
            <div className="relative h-96 md:h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 rounded-3xl transform -rotate-6"></div>
              <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 to-secondary/10 rounded-3xl transform rotate-6"></div>
              
              <div className="relative h-full bg-gradient-to-br from-primary/5 to-accent/5 rounded-3xl p-8 flex flex-col items-center justify-center space-y-6">
                <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center">
                  <Heart className="w-12 h-12 text-primary" />
                </div>
                <p className="text-center text-foreground font-medium max-w-xs">
                  Wellness conversations powered by Ayurveda
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              How We Help
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From digestion to stress, skin to sleep — we guide you with science-backed Ayurveda
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Heart,
                title: "Women's Wellness",
                description: "Period pain, PMS, and hormonal balance guidance rooted in Ayurvedic wisdom."
              },
              {
                icon: Zap,
                title: "Gut Health",
                description: "Understand digestion, bloating, and constipation with personalized Ayurvedic tips."
              },
              {
                icon: Leaf,
                title: "Holistic Healing",
                description: "Sleep, stress, skin, and muscle wellness — all connected through Ayurveda."
              }
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-8 rounded-xl bg-gradient-to-br from-primary/5 to-secondary/5 border border-border hover:border-primary/30 transition-colors"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Our Products
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Scientifically-formulated Ayurvedic wellness products crafted to support your health
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { name: "Muscle Mercy", emoji: "💪", color: "from-accent/20" },
              { name: "Gut Reset", emoji: "🌿", color: "from-primary/20" },
              { name: "Period Pacifier", emoji: "🌸", color: "from-secondary/20" },
              { name: "Tranquil Tonic", emoji: "🧘", color: "from-accent/20" },
              { name: "Acne SOS", emoji: "✨", color: "from-primary/20" }
            ].map((product, idx) => (
              <div
                key={idx}
                className={cn(
                  "p-6 rounded-xl bg-gradient-to-br",
                  product.color,
                  "to-background border border-border hover:shadow-lg transition-all duration-200 cursor-pointer group"
                )}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  {product.emoji}
                </div>
                <h4 className="font-semibold text-foreground text-sm">
                  {product.name}
                </h4>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-muted-foreground mb-6">
              Learn more about these products in our AI Care Assistant
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary/10 to-accent/10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">
            Ready to Talk Wellness?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Ask us anything about Ayurveda, your health, or our products. We're here to listen, educate, and support your wellness journey.
          </p>
          
          <Link
            to="/chat"
            className={cn(
              "inline-flex items-center justify-center gap-2 px-8 py-4",
              "bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg",
              "transition-all duration-200 shadow-lg hover:shadow-xl",
              "group"
            )}
          >
            Start Your Free Chat
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-foreground">Amiy Naturals</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Science-backed Ayurvedic wellness for modern life.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition">Chat with Assistant</a></li>
                <li><a href="#" className="hover:text-foreground transition">Our Products</a></li>
                <li><a href="#" className="hover:text-foreground transition">Learn Ayurveda</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition">About Us</a></li>
                <li><a href="#" className="hover:text-foreground transition">Blog</a></li>
                <li><a href="#" className="hover:text-foreground transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition">Privacy</a></li>
                <li><a href="#" className="hover:text-foreground transition">Terms</a></li>
                <li><a href="#" className="hover:text-foreground transition">Disclaimer</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border pt-8">
            <p className="text-center text-sm text-muted-foreground">
              © 2024 Amiy Naturals. All rights reserved. We're not doctors — always consult a healthcare professional.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
