import { Link } from "react-router-dom";
import { Droplets, Utensils, Heart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/lib/auth";
import { NewsletterSignup } from "@/components/NewsletterSignup";

const features = [
  {
    icon: Droplets,
    title: "Stay Hydrated",
    description: "Proper hydration is key to energy and health.",
  },
  {
    icon: Utensils,
    title: "Eat Mindfully",
    description: "Learn to listen to your body's needs.",
  },
  {
    icon: Heart,
    title: "Move Your Body",
    description: "Discover joyful ways to stay active every day.",
  },
];

const featuredContent = [
  {
    tag: "Recipes",
    title: "5-Minute Healthy Breakfasts",
    image: "https://images.unsplash.com/photo-1494597564530-871f2b93ac55?w=600",
  },
  {
    tag: "Nutrition",
    title: "Beginner's Guide to Meal Prep",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600",
  },
  {
    tag: "Wellness",
    title: "Mindful Movement Exercises",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600",
  },
];

export default function Index() {
  const { user } = useAuth();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.6) 100%), url("https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1920")`,
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-32 sm:px-6 lg:px-8 lg:py-40">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="animate-fade-in text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
              Start Your Healthier Year Today
            </h1>
            <p className="mt-6 animate-fade-in text-lg text-white/90 [animation-delay:200ms]">
              Achieve your wellness goals and feel your best. Join us to make this year your healthiest one yet.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4 animate-fade-in [animation-delay:400ms]">
              <Button variant="hero" size="xl" asChild>
                <Link to="/nutrition">
                  Explore Nutrition Tips
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button variant="hero-secondary" size="xl" asChild>
                <Link to={user ? "/consultations" : "/signup"}>
                  Book Consultation
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Why Start Now Section */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Why Start Now?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            The new year is the perfect time to commit to your health and wellness journey.
          </p>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group relative rounded-2xl border border-border bg-card p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-card-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Content Section */}
      <section className="py-20 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Featured Content
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            Explore our latest nutrition tips and wellness guides.
          </p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredContent.map((item, index) => (
              <Link
                key={item.title}
                to="/nutrition"
                className="group overflow-hidden rounded-2xl bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="p-6">
                  <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {item.tag}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-card-foreground group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Button variant="outline" size="lg" asChild>
              <Link to="/nutrition">
                View All Articles
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <NewsletterSignup source="landing" />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
            Ready to Transform Your Health?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/90">
            Start your wellness journey today. Create an account to track your goals and book consultations.
          </p>
          <div className="mt-8">
            <Button
              variant="hero-secondary"
              size="xl"
              asChild
              className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
            >
              <Link to={user ? "/dashboard" : "/signup"}>
                {user ? "Go to Dashboard" : "Get Started Free"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}