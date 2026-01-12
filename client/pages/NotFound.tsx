import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Home, Leaf, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-lg">
        {/* Icon */}
        <div className="mb-8">
          <div className="inline-block relative">
            <div className="text-6xl font-bold text-primary">404</div>
            <Leaf className="absolute top-0 right-0 w-8 h-8 text-accent animate-bounce" />
          </div>
        </div>

        {/* Text */}
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
          Oops! That path isn't here
        </h1>

        <p className="text-lg text-muted-foreground mb-8">
          This wellness destination doesn't exist yet. But your journey to better health can start right now! 💚
        </p>

        {/* Quick Links */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className={cn(
              "inline-flex items-center justify-center gap-2 px-6 py-3",
              "bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg",
              "transition-all duration-200 shadow-lg hover:shadow-xl",
              "group"
            )}
          >
            <Home className="w-5 h-5" />
            Back to Home
          </Link>

          <Link
            to="/chat"
            className={cn(
              "inline-flex items-center justify-center gap-2 px-6 py-3",
              "border-2 border-primary text-primary hover:bg-primary/5 font-semibold rounded-lg",
              "transition-all duration-200",
              "group"
            )}
          >
            Start Chatting
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Footer */}
        <p className="text-sm text-muted-foreground mt-12">
          Need help? Chat with us about wellness, Ayurveda, or our products anytime! 🌿
        </p>
      </div>
    </div>
  );
};

export default NotFound;
