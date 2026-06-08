"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Layers, Activity, Cpu, ArrowRight, BookOpen, Clock, Lock, ShieldAlert, FastForward } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden selection:bg-primary/20">
      
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] opacity-20 dark:opacity-10 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/40 to-blue-500/40 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
      </div>

      <header className="sticky top-0 z-50 border-b bg-card/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center text-white shadow-md">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight leading-none hidden sm:block">OSAAT Engine</h1>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5 hidden sm:block">OS Alternate Assessment</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button asChild variant="default" size="sm" className="hidden sm:flex shadow-md font-bold rounded-full px-6">
              <Link href="/simulator">Boot Simulator</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col relative z-10">
        
        {/* --- Hero Section & Credits --- */}
        <section className="flex flex-col items-center justify-center text-center px-4 pt-20 pb-16 sm:pt-28 sm:pb-24 container mx-auto">
          <Badge className="mb-6 bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 px-4 py-1.5 rounded-full shadow-sm text-xs sm:text-sm font-bold uppercase tracking-wider">
            Operating Systems
          </Badge>
          
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight mb-6 max-w-4xl leading-tight">
            Alternate Assessment <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Tool</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed font-medium">
            An interactive simulation engine demonstrating CPU Scheduling Algorithms and Concurrency Control through a real-world e-commerce architecture.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mb-16">
            <Button asChild size="lg" className="h-14 px-8 text-base font-bold rounded-full shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
              <Link href="/simulator">
                Launch Application <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>

          {/* Academic Credits Card */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 bg-card/60 backdrop-blur-xl border border-border/50 px-6 sm:px-10 py-6 rounded-3xl shadow-xl">
            <div className="flex items-center gap-4">
              <div className="bg-white p-2 rounded-xl shadow-sm">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/en/5/5f/B.M.S._College_of_Engineering_logo.svg" 
                  alt="BMSCE Logo" 
                  className="h-14 sm:h-16 w-auto object-contain"
                  onError={(e) => {
                    // Fallback just in case the Wikipedia link acts up
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <div className="text-left">
                <p className="text-foreground font-black text-sm sm:text-lg uppercase tracking-tight">B.M.S. College of Engineering</p>
                <p className="text-xs sm:text-sm font-bold text-primary mt-0.5">Section: 4G</p>
              </div>
            </div>
            
            <div className="hidden sm:block w-px h-16 bg-border/60"></div>
            <div className="w-full h-px bg-border/60 sm:hidden"></div>
            
            <div className="text-left w-full sm:w-auto">
              <p className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1.5">Developed By</p>
              <div className="space-y-1">
                <div className="flex justify-between sm:justify-start gap-4 text-sm sm:text-base">
                  <strong className="text-foreground">Vijai VS</strong>
                  <span className="text-muted-foreground font-mono">1BM24AI189</span>
                </div>
                <div className="flex justify-between sm:justify-start gap-4 text-sm sm:text-base">
                  <strong className="text-foreground">Ujwal Venkatesh</strong>
                  <span className="text-muted-foreground font-mono">1BM24AI179</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- Concept Explanation Section --- */}
        <section className="bg-muted/30 py-20 border-t border-border/50 relative">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-16">
              <div className="inline-flex items-center justify-center p-3 bg-primary/10 text-primary rounded-2xl mb-4">
                <BookOpen className="w-6 h-6" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">Under The Hood: OS Concepts</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
                This tool translates textbook Operating System principles into a tangible e-commerce fulfillment engine. Here is the architectural breakdown.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              
              {/* Concept 1: Scheduling Intro */}
              <div className="bg-card border border-border/50 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold">Process Scheduling</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                  In an OS, the CPU must decide which process in the <strong>Ready Queue</strong> gets executed next. In our simulation, the CPU is the warehouse packing team, and the Processes are incoming customer orders. We measure efficiency using:
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                    <span><strong>Arrival Time (AT):</strong> The exact millisecond the user clicked "Checkout".</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                    <span><strong>Burst Time (BT):</strong> The time required to pack the order.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                    <span><strong>Turnaround Time (TAT):</strong> Total time from checkout to dispatch.</span>
                  </li>
                </ul>
              </div>

              {/* Concept 2: Race Conditions */}
              <div className="bg-card border border-border/50 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-500/10 text-purple-500 rounded-lg">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold">Concurrency & Race Conditions</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                  When multiple threads (users) attempt to read and write to a shared resource (inventory database) simultaneously, data corruption occurs. This is known as a <strong>Race Condition</strong>.
                </p>
                <p className="text-muted-foreground text-sm leading-relaxed border-l-2 border-purple-500 pl-4 py-1 bg-purple-500/5 rounded-r-lg">
                  <strong>The Solution: Mutex Locks.</strong> We demonstrate how an OS uses Mutual Exclusion. When User A begins checkout, they acquire a lock on the database row. User B is blocked until User A releases the lock, strictly preventing overselling.
                </p>
              </div>

              {/* Concept 3: FCFS & SJF */}
              <div className="bg-card border border-border/50 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold">FCFS vs. SJF</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-sm text-foreground mb-1">First-Come, First-Served (FCFS)</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Non-preemptive. Orders are processed exactly as they arrive. This often causes the <strong>Convoy Effect</strong>, where small orders get stuck waiting behind massive, time-consuming orders, destroying average wait times.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-foreground mb-1">Shortest Job First (SJF)</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Non-preemptive. The CPU tackles the smallest orders first. This guarantees the lowest possible average waiting time, but introduces the risk of <strong>Starvation</strong>—where large orders wait forever if small orders keep arriving.
                    </p>
                  </div>
                </div>
              </div>

              {/* Concept 4: Priority & RR */}
              <div className="bg-card border border-border/50 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg">
                    <FastForward className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold">Priority & Round Robin</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-sm text-foreground mb-1">Priority Scheduling</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Orders are processed based on their VIP Tier (Platinum = Priority 1). Highest priority is dispatched first regardless of arrival time, mimicking real-time mission-critical OS threads.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-foreground mb-1">Round Robin (RR)</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Preemptive. The CPU gives each order a fixed slice of time (<strong>Time Quantum</strong>). If the order isn't finished, it gets pushed to the back of the queue. Ensures absolute fairness and high responsiveness at the cost of context-switching overhead.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 py-8 bg-card mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm font-medium text-muted-foreground">
            &copy; {new Date().getFullYear()} OSAAT Engine. Developed for BMS College of Engineering.
          </p>
        </div>
      </footer>
    </div>
  );
}

// Utility Badge Component
function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return <span className={`inline-flex items-center rounded-full transition-colors ${className}`}>{children}</span>;
}