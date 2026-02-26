import Link from 'next/link'
import { ArrowRight, Sparkles, Layers, Search, Zap } from 'lucide-react'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col relative overflow-hidden bg-gradient-to-br from-background via-background to-blue-950/5">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/3 -right-4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse delay-500" />
      </div>
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto w-full backdrop-blur-sm">
        <div className="flex items-center gap-2.5 font-bold text-xl tracking-tight">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
            <Layers className="w-5 h-5" />
          </div>
          <span className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">MediaMind</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-2 rounded-lg hover:bg-secondary/50">
            Login
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center h-10 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-medium transition-all hover:shadow-lg hover:shadow-blue-500/25 hover:scale-105"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center space-y-8 max-w-5xl mx-auto mt-10 sm:mt-0">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/10 to-violet-500/10 px-4 py-2 rounded-full border border-blue-500/20 text-xs font-medium backdrop-blur-md mb-8 shadow-lg">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent font-semibold">New: Semantic Video Search</span>
          </div>

          <h1 className="text-6xl sm:text-8xl font-black tracking-tight mb-8 leading-[1.1]">
            <span className="bg-gradient-to-b from-foreground via-foreground to-foreground/60 bg-clip-text text-transparent">Organize your media</span>
            <br />
            <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-purple-500 bg-clip-text text-transparent">with Intelligence</span>
          </h1>

          <p className="text-xl sm:text-2xl text-muted-foreground/90 leading-relaxed max-w-3xl mx-auto mb-12 font-light">
            Upload images, videos, and documents. Let our AI automatically tag, categorize, and extract insights. Find exactly what you need in milliseconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center h-14 px-10 rounded-2xl bg-gradient-to-r from-blue-600 via-violet-600 to-purple-600 text-white font-semibold transition-all shadow-[0_8px_30px_rgba(37,99,235,0.3)] hover:shadow-[0_8px_40px_rgba(37,99,235,0.5)] hover:scale-105 group w-full sm:w-auto"
            >
              Launch App
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="https://youtu.be/w_B33aT1PqE"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-14 px-10 rounded-2xl border-2 border-border/50 bg-background/80 hover:bg-background text-foreground font-semibold transition-all w-full sm:w-auto backdrop-blur-xl hover:border-border"
            >
              View Demo
            </a>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-5xl mt-20 text-left animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
          <div className="group p-8 rounded-3xl bg-gradient-to-br from-blue-500/5 to-blue-500/10 border border-blue-500/10 backdrop-blur-xl hover:border-blue-500/30 transition-all hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-5 shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-xl mb-3">Auto-Tagging</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">Files are instantly analyzed and tagged with relevant keywords and topics.</p>
          </div>
          <div className="group p-8 rounded-3xl bg-gradient-to-br from-violet-500/5 to-violet-500/10 border border-violet-500/10 backdrop-blur-xl hover:border-violet-500/30 transition-all hover:shadow-xl hover:shadow-violet-500/10 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center mb-5 shadow-lg shadow-violet-500/30 group-hover:scale-110 transition-transform">
              <Search className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-xl mb-3">Semantic Search</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">Search by description or concept using vector embeddings.</p>
          </div>
          <div className="group p-8 rounded-3xl bg-gradient-to-br from-emerald-500/5 to-emerald-500/10 border border-emerald-500/10 backdrop-blur-xl hover:border-emerald-500/30 transition-all hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center mb-5 shadow-lg shadow-emerald-500/30 group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-xl mb-3">Smart Organization</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">Automatically sort files into intelligent collections.</p>
          </div>
        </div>
      </div>
    </main>
  )
}
