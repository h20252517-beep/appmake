/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Sparkles, ArrowRight, RefreshCw, Info, Lightbulb, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { generateDiscovery, DiscoveryResult, RANDOM_TOPICS } from "./lib/gemini";

export default function App() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiscoveryResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (topic: string = query) => {
    if (!topic.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await generateDiscovery(topic);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleFeelingLucky = () => {
    const randomTopic = RANDOM_TOPICS[Math.floor(Math.random() * RANDOM_TOPICS.length)];
    setQuery(randomTopic);
    handleSearch(randomTopic);
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center px-4 py-12 md:py-24">
      <div className="atmosphere" />
      
      {/* Header / Logo */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 mb-12"
      >
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
          <Sparkles className="text-primary-foreground w-6 h-6" />
        </div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Spark AI</h1>
      </motion.div>

      {/* Search Section */}
      <motion.div 
        layout
        className="w-full max-w-2xl space-y-6"
      >
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-500" />
          <div className="relative flex items-center glass rounded-2xl overflow-hidden">
            <Search className="ml-4 text-foreground/40 w-5 h-5" />
            <Input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="What do you want to discover today?"
              className="border-none bg-transparent h-14 text-lg focus-visible:ring-0 placeholder:text-foreground/30"
            />
            <Button 
              onClick={() => handleSearch()}
              disabled={loading}
              className="mr-2 rounded-xl h-10 px-4"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Button 
            variant="outline" 
            onClick={handleFeelingLucky}
            disabled={loading}
            className="glass hover:bg-white/10 border-white/10 rounded-full px-6"
          >
            <Sparkles className="w-4 h-4 mr-2 text-accent" />
            I'm feeling lucky
          </Button>
          {RANDOM_TOPICS.slice(0, 3).map((topic) => (
            <Button
              key={topic}
              variant="ghost"
              onClick={() => {
                setQuery(topic);
                handleSearch(topic);
              }}
              className="text-foreground/50 hover:text-foreground text-sm"
            >
              {topic}
            </Button>
          ))}
        </div>
      </motion.div>

      {/* Results Section */}
      <div className="w-full max-w-4xl mt-16">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-6"
            >
              <Card className="glass border-white/10 overflow-hidden">
                <CardHeader>
                  <Skeleton className="h-8 w-1/3 bg-white/10" />
                  <Skeleton className="h-4 w-2/3 bg-white/10" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-24 w-full bg-white/10" />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Skeleton className="h-32 bg-white/10" />
                    <Skeleton className="h-32 bg-white/10" />
                    <Skeleton className="h-32 bg-white/10" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Main Discovery Card */}
              <Card className="glass border-white/10 overflow-hidden relative group">
                {/* Decorative Background Glow */}
                <div 
                  className="absolute top-0 right-0 w-64 h-64 blur-[100px] opacity-20 -z-10"
                  style={{ background: result.vibe.colors[0] }}
                />
                
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="glass border-white/10 text-accent uppercase tracking-widest text-[10px]">
                      Discovery Card
                    </Badge>
                    <div className="flex gap-1">
                      {result.vibe.colors.map((c) => (
                        <div key={c} className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>
                  <CardTitle className="text-4xl md:text-5xl font-display font-bold leading-tight">
                    {result.title}
                  </CardTitle>
                  <p className="text-xl text-foreground/70 font-light italic mt-4">
                    "{result.essence}"
                  </p>
                </CardHeader>

                <CardContent className="pt-6 space-y-8">
                  {/* Insights Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {result.insights.map((insight, i) => (
                      <div key={i} className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-2">
                          <Info className="w-4 h-4" />
                        </div>
                        <p className="text-sm leading-relaxed text-foreground/80">
                          {insight}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Creative Spark Section */}
                  <div className="p-6 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 border border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                      <Lightbulb className="w-6 h-6 text-accent" />
                      <h3 className="text-lg font-display font-semibold">Creative Spark</h3>
                    </div>
                    <p className="text-lg leading-relaxed text-foreground/90">
                      {result.creativeSpark}
                    </p>
                  </div>

                  {/* Vibe Footer */}
                  <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2 text-xs text-foreground/40 uppercase tracking-widest">
                      <Palette className="w-3 h-3" />
                      Aesthetic: {result.vibe.mood}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex justify-center gap-4">
                <Button 
                  onClick={() => handleSearch()} 
                  variant="outline" 
                  className="glass rounded-full px-8"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate
                </Button>
              </div>
            </motion.div>
          ) : error ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center p-12 glass rounded-3xl border-destructive/20"
            >
              <p className="text-destructive mb-4">{error}</p>
              <Button onClick={() => handleSearch()} variant="outline">Try Again</Button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center space-y-4 opacity-30"
            >
              <p className="text-sm font-mono uppercase tracking-[0.3em]">Waiting for a spark...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-24 text-foreground/20 text-[10px] uppercase tracking-[0.2em] font-mono">
        Powered by Gemini 3 & Spark Engine
      </footer>
    </div>
  );
}
