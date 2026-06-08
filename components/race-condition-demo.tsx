"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Play, RotateCcw, AlertTriangle, ShieldCheck, Database, ShoppingCart, CreditCard, Lock, LockOpen, XCircle, CheckCircle2, User,Activity } from "lucide-react";

export function RaceConditionDemo() {
  const [useLocks, setUseLocks] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);

  // The step-by-step narrative without locks (Overselling Disaster)
  const stepsWithoutLocks = [
    { aState: "reading", bState: "idle", db: 1, msg: "User A hits checkout. System reads Database: Stock is 1." },
    { aState: "reading", bState: "reading", db: 1, msg: "Context Switch! User B hits checkout. System reads Database: Stock is 1." },
    { aState: "validating", bState: "reading", db: 1, msg: "User A validates stock > 0. It is. Proceeding to payment." },
    { aState: "validating", bState: "validating", db: 1, msg: "User B validates stock > 0. It is. Proceeding to payment." },
    { aState: "paying", bState: "validating", db: 1, msg: "User A is entering credit card details..." },
    { aState: "paying", bState: "paying", db: 1, msg: "User B is entering credit card details..." },
    { aState: "done", bState: "paying", db: 0, msg: "User A payment clears! Stock reduced by 1. (New Stock: 0)" },
    { aState: "done", bState: "done", db: -1, msg: "User B payment clears! Stock reduced by 1. (New Stock: -1). OVERSOLD!" },
  ];

  // The step-by-step narrative with Mutex Locks (Safe)
  const stepsWithLocks = [
    { aState: "locking", bState: "idle", db: 1, msg: "User A hits checkout and ACQUIRES MUTEX LOCK on the product." },
    { aState: "reading", bState: "waiting", db: 1, msg: "User B hits checkout, but hits the Lock. User B is BLOCKED." },
    { aState: "validating", bState: "waiting", db: 1, msg: "User A validates stock > 0. Proceeding to payment." },
    { aState: "paying", bState: "waiting", db: 1, msg: "User A is processing payment. User B is still spinning/waiting." },
    { aState: "done", bState: "waiting", db: 0, msg: "User A payment clears! Stock reduced to 0." },
    { aState: "unlocked", bState: "locking", db: 0, msg: "User A releases Lock. User B now ACQUIRES LOCK." },
    { aState: "unlocked", bState: "reading", db: 0, msg: "User B reads Database: Stock is now 0." },
    { aState: "unlocked", bState: "failed", db: 0, msg: "User B validates stock. Fails. Order rejected cleanly. SAFE!" },
  ];

  const currentSteps = useLocks ? stepsWithLocks : stepsWithoutLocks;
  const activeStep = stepIndex >= 0 ? currentSteps[stepIndex] : null;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRunning && stepIndex < currentSteps.length - 1) {
      timer = setTimeout(() => {
        setStepIndex(prev => prev + 1);
      }, 1800); // Speed of the simulation
    } else if (stepIndex >= currentSteps.length - 1) {
      setIsRunning(false);
    }
    return () => clearTimeout(timer);
  }, [isRunning, stepIndex, currentSteps]);

  const reset = () => {
    setIsRunning(false);
    setStepIndex(-1);
  };

  // Helper to render user status bubbles
  const renderStatus = (state: string) => {
    switch(state) {
      case "idle": return <Badge variant="outline" className="text-muted-foreground">Browsing...</Badge>;
      case "locking": return <Badge className="bg-amber-500 hover:bg-amber-600"><Lock className="w-3 h-3 mr-1" /> Locking DB</Badge>;
      case "reading": return <Badge className="bg-blue-500 hover:bg-blue-600"><Database className="w-3 h-3 mr-1" /> Reading DB</Badge>;
      case "validating": return <Badge className="bg-indigo-500 hover:bg-indigo-600"><ShoppingCart className="w-3 h-3 mr-1" /> Validating</Badge>;
      case "paying": return <Badge className="bg-purple-500 hover:bg-purple-600 animate-pulse"><CreditCard className="w-3 h-3 mr-1" /> Processing Pay</Badge>;
      case "waiting": return <Badge variant="destructive" className="animate-pulse"><Lock className="w-3 h-3 mr-1" /> Blocked</Badge>;
      case "done": return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle2 className="w-3 h-3 mr-1" /> Purchased</Badge>;
      case "unlocked": return <Badge variant="outline" className="text-green-500 border-green-500"><CheckCircle2 className="w-3 h-3 mr-1" /> Finished</Badge>;
      case "failed": return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Out of Stock</Badge>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Controls Bar */}
      <Card className="bg-card/60 backdrop-blur-md border border-border/50 shadow-sm overflow-hidden">
        <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" /> Concurrency Simulator
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Watch two users try to buy the exact same item at the same time.</p>
          </div>
          
          <div className="flex items-center gap-6 w-full sm:w-auto bg-muted/40 p-2 sm:p-3 rounded-xl border border-border/50">
            <div className="flex items-center space-x-3">
              <Switch
                id="mutex-toggle"
                checked={useLocks}
                onCheckedChange={(val) => { setUseLocks(val); reset(); }}
                disabled={isRunning}
                className="data-[state=checked]:bg-green-500"
              />
              <Label htmlFor="mutex-toggle" className="text-sm font-bold flex items-center gap-1.5 cursor-pointer select-none">
                OS Mutex Locks
                {useLocks ? <ShieldCheck className="w-4 h-4 text-green-500" /> : <AlertTriangle className="w-4 h-4 text-yellow-500" />}
              </Label>
            </div>
            <div className="w-px h-8 bg-border/60" />
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => setIsRunning(!isRunning)} disabled={stepIndex >= currentSteps.length - 1} className="shadow-md font-bold px-4">
                {isRunning ? "Pause" : "Play"}
                {!isRunning && <Play className="w-4 h-4 ml-1.5" />}
              </Button>
              <Button size="sm" variant="outline" onClick={reset} className="shadow-sm px-3">
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Product & Database Status */}
        <Card className="lg:col-span-1 shadow-lg border border-border/50 bg-card/60 backdrop-blur-xl flex flex-col">
          <div className="relative h-40 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex flex-col justify-between p-5 border-b">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.15),transparent_70%)] pointer-events-none" />
            <div className="flex justify-between items-start z-10">
              <Badge className="bg-primary/20 text-primary border-primary/30 font-bold tracking-widest uppercase text-[10px]">1 Left in stock</Badge>
              <span className="text-white font-mono font-black text-xl tracking-tight">$1,999</span>
            </div>
            <div className="z-10 mt-auto">
              <h4 className="text-white font-black text-xl leading-tight tracking-tight">GeForce RTX 5090</h4>
              <p className="text-slate-400 text-xs mt-1 font-medium">Extremely High Demand Item</p>
            </div>
          </div>

          <CardContent className="p-6 space-y-6 flex-1 flex flex-col justify-center bg-muted/10">
            <div className="text-center space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Database Record</p>
              
              <div className={`relative mx-auto w-32 h-32 rounded-2xl flex flex-col items-center justify-center border-4 shadow-xl transition-all duration-500
                ${!activeStep ? 'bg-card border-border/50' : 
                  activeStep.db > 0 ? 'bg-blue-500/10 border-blue-500/30 text-blue-500' : 
                  activeStep.db === 0 ? 'bg-green-500/10 border-green-500/30 text-green-500' : 
                  'bg-destructive/10 border-destructive/50 text-destructive animate-pulse'}`}
              >
                {/* Lock Overlay */}
                {useLocks && (activeStep?.aState === 'locking' || activeStep?.aState === 'reading' || activeStep?.aState === 'validating' || activeStep?.aState === 'paying' || activeStep?.bState === 'locking' || activeStep?.bState === 'reading') && (
                  <div className="absolute -top-3 -right-3 bg-amber-500 text-white p-2 rounded-lg shadow-lg animate-bounce">
                    <Lock className="w-5 h-5" />
                  </div>
                )}
                {useLocks && (!activeStep || activeStep?.aState === 'unlocked') && (
                  <div className="absolute -top-3 -right-3 bg-muted border border-border text-muted-foreground p-2 rounded-lg shadow-sm">
                    <LockOpen className="w-5 h-5" />
                  </div>
                )}
                
                <Database className="w-8 h-8 mb-2 opacity-80" />
                <span className="text-4xl font-black font-mono">{activeStep ? activeStep.db : 1}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest mt-1 opacity-80">Stock</span>
              </div>
            </div>

            {/* Alert Banner */}
            <div className="min-h-[80px]">
              {activeStep?.db === -1 && (
                <div className="p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <strong className="block mb-1 text-sm">OVERSOLD DISASTER!</strong>
                    Because both users read "Stock: 1" at the same time, the system sold the same item twice. 
                  </div>
                </div>
              )}
              {useLocks && stepIndex >= currentSteps.length - 1 && activeStep?.db === 0 && (
                <div className="p-4 bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 rounded-xl flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <strong className="block mb-1 text-sm">TRANSACTION SAFE</strong>
                    The Mutex Lock prevented User B from reading the database until User A's transaction was completely finished.
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right Side: The Timeline Narrative */}
        <Card className="lg:col-span-2 shadow-xl border border-border/50 bg-card/60 backdrop-blur-xl flex flex-col">
          <CardHeader className="bg-muted/30 p-5 border-b border-border/50">
            <CardTitle className="text-lg font-bold">Execution Timeline</CardTitle>
          </CardHeader>
          
          <CardContent className="p-6 flex flex-col gap-6">
            
            {/* User Tracks */}
            <div className="grid grid-cols-2 gap-4 sm:gap-8">
              {/* User A Track */}
              <div className="bg-background rounded-xl border border-border/50 p-4 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-500 mb-2">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm">User A (Alice)</h5>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">Thread-01</p>
                  </div>
                  <div className="mt-2 h-8">
                    {renderStatus(activeStep ? activeStep.aState : "idle")}
                  </div>
                </div>
              </div>

              {/* User B Track */}
              <div className="bg-background rounded-xl border border-border/50 p-4 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-purple-500" />
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center text-purple-500 mb-2">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm">User B (Bob)</h5>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">Thread-02</p>
                  </div>
                  <div className="mt-2 h-8">
                    {renderStatus(activeStep ? activeStep.bState : "idle")}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Narrative Log */}
            <div className="bg-slate-950 rounded-xl p-5 border border-slate-800 flex-1 flex items-center shadow-inner mt-4">
              {activeStep ? (
                <p className="text-base sm:text-lg font-medium font-mono text-emerald-400">
                  {"> "} {activeStep.msg}
                </p>
              ) : (
                <p className="text-slate-600 font-mono text-sm">
                  {">"} Awaiting simulation start... Press play to begin concurrent requests.
                </p>
              )}
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}