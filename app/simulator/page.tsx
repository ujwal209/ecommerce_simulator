"use client";

import React, { useState } from "react";
import { SchedulingVisualizer } from "@/components/scheduling-visualizer";
import { RaceConditionDemo } from "@/components/race-condition-demo";
import { Layers, Activity, Cpu, Settings2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SimulatorDashboard() {
  const [activeModule, setActiveModule] = useState<"scheduling" | "race">("scheduling");

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col overflow-hidden selection:bg-primary/20">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-primary/20 blur-[120px] rounded-full pointer-events-none opacity-60 dark:opacity-20 mix-blend-screen" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-blue-500/20 blur-[120px] rounded-full pointer-events-none opacity-60 dark:opacity-20 mix-blend-screen" />
      
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <Cpu className="w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-black tracking-tight leading-none">OS Simulator</h1>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">E-Commerce Engine</p>
            </div>
          </div>
          
          {/* Module Navigation (Proper Routing) */}
          <nav className="flex items-center gap-1 bg-muted/30 p-1.5 rounded-full border border-border/50 shadow-sm">
            <button 
              onClick={() => setActiveModule("scheduling")}
              className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${activeModule === "scheduling" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
            >
              <Layers className={`w-4 h-4 ${activeModule === "scheduling" ? "text-primary" : ""}`} /> 
              <span className="hidden sm:inline">Process Scheduling</span>
              <span className="sm:hidden">Scheduling</span>
            </button>
            <button 
              onClick={() => setActiveModule("race")}
              className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${activeModule === "race" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
            >
              <Activity className={`w-4 h-4 ${activeModule === "race" ? "text-primary" : ""}`} /> 
              <span className="hidden sm:inline">Race Conditions</span>
              <span className="sm:hidden">Race Cond.</span>
            </button>
          </nav>

          {/* Right: Status & Theme */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-muted/50 rounded-full border border-border/50 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-muted-foreground">Systems Online</span>
            </div>
            <div className="w-px h-6 bg-border/50 hidden sm:block mx-1" />
            <ThemeToggle />
          </div>
          
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 container mx-auto px-4 py-8 sm:py-12 max-w-7xl relative z-10">
        
        {/* Dynamic Hero Section */}
        <div className="mb-10 sm:mb-12 max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4 border border-primary/20 shadow-sm">
            <Settings2 className="w-3.5 h-3.5" /> Core Operations
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4 leading-tight">
            {activeModule === "scheduling" ? (
              <>Process Scheduling <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Engine</span></>
            ) : (
              <>Concurrency & <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Synchronization</span></>
            )}
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg font-medium max-w-2xl leading-relaxed">
            {activeModule === "scheduling" 
              ? "Simulate how operating systems allocate CPU time to queued tasks. Add products to the cart to dispatch orders and watch the algorithms prioritize the fulfillment pipeline in real-time."
              : "Explore what happens when multiple users attempt to checkout the exact same item simultaneously, and see how OS-level Mutex Locks prevent catastrophic overselling."}
          </p>
        </div>

        {/* View Switcher */}
        <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
          {activeModule === "scheduling" ? <SchedulingVisualizer /> : <RaceConditionDemo />}
        </div>
        
      </main>
    </div>
  );
}