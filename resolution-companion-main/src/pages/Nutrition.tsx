import { useState, useEffect, useMemo } from "react";
import { Search, ArrowLeft, Clock, User, BookOpen, X, Share2, Bookmark, Filter } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { ReadingProgress, estimateReadingTime } from "@/components/ReadingProgress";
import { useAuth } from "@/lib/auth";

interface Article {
  id: string;
  title: string;
  summary: string | null;
  body: string | null;
  tags: string[] | null;
  image_url: string | null;
  author: string | null;
  read_time: string | null;
  created_at: string;
}

const tagColors: Record<string, string> = {
  Recipes: "bg-orange-500",
  "Healthy Eating": "bg-green-500",
  Mindfulness: "bg-purple-500",
  Wellness: "bg-blue-500",
  "Meal Prep": "bg-yellow-600",
  Nutrition: "bg-emerald-500",
  Fitness: "bg-red-500",
  Habits: "bg-pink-500",
  Hydration: "bg-cyan-500",
  Sleep: "bg-indigo-500",
};

export default function Nutrition() {
  const { user } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [bookmarkedArticles, setBookmarkedArticles] = useState<string[]>([]);

  useEffect(() => {
    fetchArticles();
    loadUserPreferences();
  }, [user]);

  const fetchArticles = async () => {
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching articles:", error);
      toast.error("Failed to load articles");
    } else {
      // Calculate reading time for articles that don't have it
      const articlesWithReadTime = (data || []).map(article => ({
        ...article,
        read_time: article.read_time || estimateReadingTime(article.body || article.summary || "")
      }));
      setArticles(articlesWithReadTime);
    }
    setLoading(false);
  };

  const loadUserPreferences = async () => {
    if (!user) {
      // Load from localStorage for non-authenticated users
      const savedTags = localStorage.getItem("preferredTags");
      const savedBookmarks = localStorage.getItem("bookmarkedArticles");
      if (savedTags) setSelectedTags(JSON.parse(savedTags));
      if (savedBookmarks) setBookmarkedArticles(JSON.parse(savedBookmarks));
      return;
    }

    const { data } = await supabase
      .from("user_preferences")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (data) {
      setSelectedTags(data.preferred_tags || []);
      setBookmarkedArticles(data.bookmarked_articles || []);
    }
  };

  const saveUserPreferences = async (tags: string[], bookmarks: string[]) => {
    if (!user) {
      // Save to localStorage for non-authenticated users
      localStorage.setItem("preferredTags", JSON.stringify(tags));
      localStorage.setItem("bookmarkedArticles", JSON.stringify(bookmarks));
      return;
    }

    await supabase
      .from("user_preferences")
      .upsert({
        user_id: user.id,
        preferred_tags: tags,
        bookmarked_articles: bookmarks,
      });
  };

  const allTags = useMemo(() => 
    Array.from(new Set(articles.flatMap((article) => article.tags || []))),
    [articles]
  );

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const searchLower = searchQuery.toLowerCase().trim();
      const matchesSearch = searchLower === "" ||
        article.title.toLowerCase().includes(searchLower) ||
        article.summary?.toLowerCase().includes(searchLower) ||
        article.author?.toLowerCase().includes(searchLower) ||
        article.tags?.some(tag => tag.toLowerCase().includes(searchLower));
      
      // Multi-tag filtering: article must have ALL selected tags
      const matchesTags = selectedTags.length === 0 || 
        selectedTags.every(tag => article.tags?.includes(tag));
      
      return matchesSearch && matchesTags;
    });
  }, [articles, searchQuery, selectedTags]);

  const handleShare = async (article: Article) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.summary || "",
          url: window.location.href,
        });
      } catch {
        // User cancelled share
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleBookmark = (article: Article) => {
    const newBookmarks = bookmarkedArticles.includes(article.id)
      ? bookmarkedArticles.filter(id => id !== article.id)
      : [...bookmarkedArticles, article.id];
    
    setBookmarkedArticles(newBookmarks);
    saveUserPreferences(selectedTags, newBookmarks);
    
    toast.success(
      bookmarkedArticles.includes(article.id)
        ? "Removed from bookmarks"
        : `"${article.title}" saved to bookmarks!`
    );
  };

  const toggleTag = (tag: string) => {
    const newTags = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    
    setSelectedTags(newTags);
    saveUserPreferences(newTags, bookmarkedArticles);
  };

  const clearSearch = () => {
    setSearchQuery("");
  };

  // Convert markdown-style text to proper markdown
  const formatArticleBody = (body: string | null) => {
    if (!body) return "";
    // The body already uses markdown format, just return it
    return body;
  };

  if (selectedArticle) {
    return (
      <Layout>
        <ReadingProgress />
        <div className="mx-auto max-w-4xl px-4 py-8">
          {/* Back button and actions */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setSelectedArticle(null)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              Back to Articles
            </button>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleBookmark(selectedArticle)}
                className={bookmarkedArticles.includes(selectedArticle.id) 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-primary"}
              >
                <Bookmark className={`h-5 w-5 ${bookmarkedArticles.includes(selectedArticle.id) ? "fill-current" : ""}`} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleShare(selectedArticle)}
                className="text-muted-foreground hover:text-primary"
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <article className="animate-in fade-in duration-500">
            {selectedArticle.image_url && (
              <div className="relative overflow-hidden rounded-2xl mb-8">
                <img
                  src={selectedArticle.image_url}
                  alt={selectedArticle.title}
                  className="w-full h-64 md:h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              </div>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {selectedArticle.tags?.map((tag) => (
                <span
                  key={tag}
                  className={`${tagColors[tag] || "bg-primary"} text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full`}
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight">
              {selectedArticle.title}
            </h1>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-8 pb-8 border-b border-border">
              <span className="flex items-center gap-2">
                <User className="h-4 w-4" />
                {selectedArticle.author || "Wellness Team"}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {selectedArticle.read_time || "5 min read"}
              </span>
              <span className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                {new Date(selectedArticle.created_at).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>

            {/* Article Body with Markdown */}
            <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground/90 prose-strong:text-foreground prose-li:text-foreground/90">
              <ReactMarkdown
                components={{
                  p: ({ children }) => (
                    <p className="mb-4 text-foreground/90 leading-relaxed text-lg">{children}</p>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-foreground">{children}</strong>
                  ),
                  h1: ({ children }) => (
                    <h1 className="text-2xl font-bold text-foreground mt-8 mb-4">{children}</h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="text-xl font-bold text-foreground mt-6 mb-3">{children}</h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-lg font-semibold text-foreground mt-4 mb-2">{children}</h3>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-inside space-y-2 mb-4 text-foreground/90">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-inside space-y-2 mb-4 text-foreground/90">{children}</ol>
                  ),
                  li: ({ children }) => (
                    <li className="text-foreground/90">{children}</li>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground my-4">
                      {children}
                    </blockquote>
                  ),
                  code: ({ children }) => (
                    <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">{children}</code>
                  ),
                }}
              >
                {formatArticleBody(selectedArticle.body)}
              </ReactMarkdown>
            </div>

            {/* Newsletter Signup */}
            <div className="mt-12 pt-8 border-t border-border">
              <NewsletterSignup source="nutrition" />
            </div>

            {/* Related articles suggestion */}
            <div className="mt-12 pt-8 border-t border-border">
              <h3 className="text-xl font-bold text-foreground mb-4">Continue Reading</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {articles
                  .filter(a => a.id !== selectedArticle.id)
                  .slice(0, 2)
                  .map((article) => (
                    <button
                      key={article.id}
                      onClick={() => {
                        setSelectedArticle(article);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="text-left p-4 rounded-xl bg-card hover:bg-accent/50 transition-colors group"
                    >
                      <p className="font-medium text-card-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {article.title}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {article.read_time || "5 min read"}
                      </p>
                    </button>
                  ))}
              </div>
            </div>
          </article>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Nutrition & Wellness
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover expert tips, healthy recipes, and wellness advice to help you achieve your health goals.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md mx-auto mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            placeholder="Search articles, topics, authors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-10 h-12 rounded-xl bg-card border-border focus:border-primary"
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Search results indicator */}
        {searchQuery && (
          <p className="text-center text-muted-foreground mb-6">
            {filteredArticles.length === 0 
              ? `No results for "${searchQuery}"`
              : `Found ${filteredArticles.length} article${filteredArticles.length !== 1 ? "s" : ""} for "${searchQuery}"`
            }
          </p>
        )}

        {/* Tags Filter - Multi-select */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {selectedTags.length === 0 
                ? "Select tags to filter articles" 
                : `Filtering by ${selectedTags.length} tag${selectedTags.length > 1 ? "s" : ""}`}
            </p>
            {selectedTags.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedTags([]);
                  saveUserPreferences([], bookmarkedArticles);
                }}
                className="h-6 text-xs"
              >
                Clear all
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  selectedTags.includes(tag)
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {tag}
                {selectedTags.includes(tag) && (
                  <X className="inline-block ml-1 h-3 w-3" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-card overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-muted" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-20 bg-muted rounded" />
                  <div className="h-6 w-full bg-muted rounded" />
                  <div className="h-4 w-3/4 bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No articles found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search or filter criteria
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setSelectedTags([]);
                saveUserPreferences([], bookmarkedArticles);
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article, index) => (
              <button
                key={article.id}
                onClick={() => setSelectedArticle(article)}
                className="group text-left rounded-2xl bg-card overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={article.image_url || "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600"}
                    alt={article.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  {article.tags?.[0] && (
                    <div
                      className={`absolute top-3 left-3 ${tagColors[article.tags[0]] || "bg-primary"} text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg`}
                    >
                      {article.tags[0]}
                    </div>
                  )}
                  {bookmarkedArticles.includes(article.id) && (
                    <div className="absolute top-3 right-3 bg-primary text-primary-foreground p-2 rounded-full shadow-lg">
                      <Bookmark className="h-4 w-4 fill-current" />
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-card-foreground group-hover:text-primary transition-colors mb-2 line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                    {article.summary}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {article.author || "Wellness Team"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {article.read_time || "5 min"}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
