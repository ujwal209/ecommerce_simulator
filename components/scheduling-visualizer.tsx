"use client";

import React, { useState, useMemo, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Minus, Trash2, Layers, Cpu, Clock, BarChart3, ShoppingCart, Settings2 } from "lucide-react";

type Order = {
  id: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  tier: string;
};

const defaultOrders: Order[] = [
  { id: "ORD-001", arrivalTime: 0, burstTime: 5, priority: 3, tier: "Silver" },
  { id: "ORD-002", arrivalTime: 1, burstTime: 3, priority: 1, tier: "Platinum" },
  { id: "ORD-003", arrivalTime: 2, burstTime: 8, priority: 2, tier: "Gold" },
];

type ScheduleStep = {
  orderId: string;
  startTime: number;
  endTime: number;
};

type ProcessMetrics = {
  id: string;
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
};

// ==========================================
// 🧠 ROCK-SOLID SCHEDULING ALGORITHMS
// ==========================================

function simulateFCFS(orders: Order[]) {
  // Sort strictly by arrival time
  const sorted = [...orders].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const steps: ScheduleStep[] = [];
  const metrics: ProcessMetrics[] = [];
  let currentTime = 0;

  for (const order of sorted) {
    if (currentTime < order.arrivalTime) {
      currentTime = order.arrivalTime; // CPU Idle gap
    }
    const startTime = currentTime;
    const endTime = startTime + order.burstTime;
    
    steps.push({ orderId: order.id, startTime, endTime });
    metrics.push({
      id: order.id,
      completionTime: endTime,
      turnaroundTime: endTime - order.arrivalTime,
      waitingTime: startTime - order.arrivalTime,
    });
    
    currentTime = endTime;
  }
  return { steps, metrics: metrics.sort((a, b) => a.id.localeCompare(b.id)) };
}

function simulateSJF(orders: Order[]) {
  const n = orders.length;
  const metrics: ProcessMetrics[] = [];
  const steps: ScheduleStep[] = [];
  let currentTime = 0;
  let completed = 0;
  const isCompleted = new Array(n).fill(false);
  
  while (completed < n) {
    let idx = -1;
    let minBurst = Infinity;
    
    // Find shortest job that has arrived
    for (let i = 0; i < n; i++) {
      if (orders[i].arrivalTime <= currentTime && !isCompleted[i]) {
        if (orders[i].burstTime < minBurst) {
          minBurst = orders[i].burstTime;
          idx = i;
        } else if (orders[i].burstTime === minBurst) {
          if (orders[i].arrivalTime < orders[idx].arrivalTime) {
            idx = i; // Tie breaker: Arrival time
          }
        }
      }
    }
    
    if (idx !== -1) {
      const order = orders[idx];
      const startTime = currentTime;
      const endTime = startTime + order.burstTime;
      
      steps.push({ orderId: order.id, startTime, endTime });
      metrics.push({
        id: order.id,
        completionTime: endTime,
        turnaroundTime: endTime - order.arrivalTime,
        waitingTime: startTime - order.arrivalTime,
      });
      
      currentTime = endTime;
      isCompleted[idx] = true;
      completed++;
    } else {
      currentTime++; // CPU Idle gap
    }
  }
  return { steps, metrics: metrics.sort((a, b) => a.id.localeCompare(b.id)) };
}

function simulatePriority(orders: Order[]) {
  const n = orders.length;
  const metrics: ProcessMetrics[] = [];
  const steps: ScheduleStep[] = [];
  let currentTime = 0;
  let completed = 0;
  const isCompleted = new Array(n).fill(false);
  
  while (completed < n) {
    let idx = -1;
    let minPriority = Infinity;
    
    // Find highest priority (lowest number) that has arrived
    for (let i = 0; i < n; i++) {
      if (orders[i].arrivalTime <= currentTime && !isCompleted[i]) {
        if (orders[i].priority < minPriority) {
          minPriority = orders[i].priority;
          idx = i;
        } else if (orders[i].priority === minPriority) {
          if (orders[i].arrivalTime < orders[idx].arrivalTime) {
            idx = i; // Tie breaker: Arrival time
          }
        }
      }
    }
    
    if (idx !== -1) {
      const order = orders[idx];
      const startTime = currentTime;
      const endTime = startTime + order.burstTime;
      
      steps.push({ orderId: order.id, startTime, endTime });
      metrics.push({
        id: order.id,
        completionTime: endTime,
        turnaroundTime: endTime - order.arrivalTime,
        waitingTime: startTime - order.arrivalTime,
      });
      
      currentTime = endTime;
      isCompleted[idx] = true;
      completed++;
    } else {
      currentTime++; // CPU Idle gap
    }
  }
  return { steps, metrics: metrics.sort((a, b) => a.id.localeCompare(b.id)) };
}

function simulateRR(rawOrders: Order[], quantum: number) {
  if (rawOrders.length === 0) return { steps: [], metrics: [] };

  // Strict sort by arrival time is REQUIRED for proper Round Robin Queueing
  const orders = [...rawOrders].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const n = orders.length;
  const remainingBurst = orders.map(o => o.burstTime);
  const queue: number[] = [];
  const isInQueue = new Array(n).fill(false);
  const metrics: ProcessMetrics[] = [];
  const steps: ScheduleStep[] = [];

  let currentTime = 0;
  let completed = 0;

  // Enqueue processes arriving at t=0
  for (let i = 0; i < n; i++) {
    if (orders[i].arrivalTime <= currentTime && !isInQueue[i]) {
      queue.push(i);
      isInQueue[i] = true;
    }
  }

  while (completed < n) {
    if (queue.length === 0) {
      currentTime++; // CPU Idle gap
      for (let i = 0; i < n; i++) {
        if (orders[i].arrivalTime <= currentTime && !isInQueue[i]) {
          queue.push(i);
          isInQueue[i] = true;
        }
      }
      continue;
    }

    const idx = queue.shift()!;
    const order = orders[idx];
    const startTime = currentTime;
    const processTime = Math.min(quantum, remainingBurst[idx]);

    remainingBurst[idx] -= processTime;
    currentTime += processTime;

    steps.push({ orderId: order.id, startTime, endTime: currentTime });

    // Step 1: Enqueue NEW processes that arrived while current process was executing
    for (let i = 0; i < n; i++) {
      if (orders[i].arrivalTime <= currentTime && !isInQueue[i]) {
        queue.push(i);
        isInQueue[i] = true;
      }
    }

    // Step 2: Re-enqueue the CURRENT process if it still has burst time remaining
    if (remainingBurst[idx] > 0) {
      queue.push(idx);
    } else {
      completed++;
      metrics.push({
        id: order.id,
        completionTime: currentTime,
        turnaroundTime: currentTime - order.arrivalTime,
        waitingTime: (currentTime - order.arrivalTime) - order.burstTime,
      });
    }
  }

  // Merge adjacent Gantt chart steps if a process ran uninterrupted
  const mergedSteps: ScheduleStep[] = [];
  for (const step of steps) {
    if (mergedSteps.length > 0 && mergedSteps[mergedSteps.length - 1].orderId === step.orderId && mergedSteps[mergedSteps.length - 1].endTime === step.startTime) {
      mergedSteps[mergedSteps.length - 1].endTime = step.endTime;
    } else {
      mergedSteps.push({ ...step });
    }
  }

  return { steps: mergedSteps, metrics: metrics.sort((a, b) => a.id.localeCompare(b.id)) };
}

function getColorsForOrderId(id: string) {
  const hash = id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const colors = [
    "from-rose-500 to-red-600", "from-blue-500 to-indigo-600", "from-emerald-400 to-teal-600", 
    "from-amber-400 to-orange-500", "from-purple-500 to-fuchsia-600", "from-pink-500 to-rose-600", 
    "from-cyan-400 to-blue-600"
  ];
  return colors[hash % colors.length];
}

const mathMarkdown = `
### OS to E-Commerce Translation

In this dashboard, CPU scheduling concepts are mapped to order fulfillment:

* **Process (PCB)** $\\rightarrow$ **Customer Order**: An order requiring warehouse packaging.
* **Arrival Time (AT)** $\\rightarrow$ **Order Time**: The time the checkout occurred.
* **Burst Time (BT)** $\\rightarrow$ **Packing Time**: Time needed to pack items.
* **Priority** $\\rightarrow$ **Customer Tier**: Platinum (P1), Gold (P2), Silver (P3).

---

### Key Metrics

**Fulfillment Time (Turnaround Time - TAT)**:
$$
\\text{TAT} = \\text{Dispatch Time (CT)} - \\text{Order Time (AT)}
$$

**Queue Wait Time (Waiting Time - WT)**:
$$
\\text{WT} = \\text{Fulfillment Time (TAT)} - \\text{Packing Time (BT)}
$$
`;

export function SchedulingVisualizer() {
  const [activeTab, setActiveTab] = useState("fcfs");
  const [timeQuantum, setTimeQuantum] = useState<number>(2); // <-- Dynamic Time Quantum
  const [orders, setOrders] = useState<Order[]>(defaultOrders);
  
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [selectedPriority, setSelectedPriority] = useState<number>(3);
  const [checkoutArrivalTime, setCheckoutArrivalTime] = useState<number>(0);
  const [checkoutBurstTime, setCheckoutBurstTime] = useState<number>(0);

  const storefrontProducts = useMemo(() => [
    { id: "prod-1", name: "RTX 5090 GPU", price: 1999, packingTime: 5, image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=300&q=80" },
    { id: "prod-2", name: "MacBook Pro M4", price: 2499, packingTime: 4, image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=300&q=80" },
    { id: "prod-3", name: "iPhone 16 Pro", price: 1099, packingTime: 2, image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=300&q=80" },
    { id: "prod-4", name: "Sony Headphones", price: 399, packingTime: 1, image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=300&q=80" },
    { id: "prod-5", name: "Samsung Odyssey OLED", price: 1299, packingTime: 6, image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=300&q=80" },
    { id: "prod-6", name: "Keychron K2 Keyboard", price: 99, packingTime: 1, image: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=300&q=80" },
  ], []);

  // Calculate base burst time from cart contents
  const cartBurstTime = useMemo(() => {
    return Object.entries(cart).reduce((acc, [productId, qty]) => {
      const p = storefrontProducts.find(prod => prod.id === productId);
      return acc + (p ? p.packingTime * qty : 0);
    }, 0);
  }, [cart, storefrontProducts]);

  // Sync manual checkout burst time with cart changes automatically
  useEffect(() => {
    setCheckoutBurstTime(cartBurstTime);
  }, [cartBurstTime]);

  const cartTotalPrice = useMemo(() => {
    return Object.entries(cart).reduce((acc, [productId, qty]) => {
      const p = storefrontProducts.find(prod => prod.id === productId);
      return acc + (p ? p.price * qty : 0);
    }, 0);
  }, [cart, storefrontProducts]);

  // Recalculate simulation whenever orders, algorithm, or quantum changes
  const simulation = useMemo(() => {
    switch (activeTab) {
      case "sjf": return simulateSJF(orders);
      case "priority": return simulatePriority(orders);
      case "rr": return simulateRR(orders, timeQuantum);
      case "fcfs":
      default:
        return simulateFCFS(orders);
    }
  }, [activeTab, orders, timeQuantum]);

  const { steps, metrics } = simulation;
  const maxTime = steps.length > 0 ? Math.max(...steps.map(s => s.endTime)) : 10;

  const handleCheckout = () => {
    if (Object.keys(cart).length === 0 || checkoutBurstTime <= 0) return;
    
    const tierName = selectedPriority === 1 ? "Platinum" : selectedPriority === 2 ? "Gold" : "Silver";
    const orderId = `ORD-${String(orders.length + 1).padStart(3, "0")}`;
    
    const newOrder: Order = {
      id: orderId,
      arrivalTime: checkoutArrivalTime,
      burstTime: checkoutBurstTime, // Applying the manual burst time
      priority: selectedPriority,
      tier: tierName
    };
    
    setOrders([...orders, newOrder]);
    setCart({});
    
    // Automatically increment arrival time to save user typing
    setCheckoutArrivalTime(prev => prev + 1);
  };

  const handleRemoveOrder = (id: string) => {
    setOrders(orders.filter(o => o.id !== id));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* ==========================================
          STATS ROW
          ========================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card/60 backdrop-blur-md border border-border/50 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wider">Pending Orders</p>
              <p className="text-2xl sm:text-3xl font-black text-foreground">{orders.length}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500/10 rounded-xl sm:rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Layers className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/60 backdrop-blur-md border border-border/50 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wider">Avg. Pack Time</p>
              <p className="text-2xl sm:text-3xl font-black text-foreground font-mono">
                {orders.length > 0 ? (orders.reduce((acc, o) => acc + o.burstTime, 0) / orders.length).toFixed(1) : "0.0"}<span className="text-sm sm:text-lg text-muted-foreground">m</span>
              </p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-500/10 rounded-xl sm:rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/60 backdrop-blur-md border border-border/50 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wider">VIP Share</p>
              <p className="text-2xl sm:text-3xl font-black text-foreground font-mono">
                {orders.length > 0 ? ((orders.filter(o => o.priority < 3).length / orders.length) * 100).toFixed(0) : "0"}<span className="text-sm sm:text-lg text-muted-foreground">%</span>
              </p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-500/10 rounded-xl sm:rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Cpu className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/60 backdrop-blur-md border border-border/50 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div className="space-y-1 w-full">
              <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wider">Active Policy</p>
              <p className="text-xs sm:text-sm font-bold mt-1 sm:mt-2 text-primary bg-primary/10 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full inline-block truncate w-full text-center">
                {activeTab === "fcfs" && "Standard FCFS"}
                {activeTab === "sjf" && "Fastest First"}
                {activeTab === "priority" && "VIP Priority"}
                {activeTab === "rr" && `Fair-Share (Q=${timeQuantum})`}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* ==========================================
            STOREFRONT CHECKOUT
            ========================================== */}
        <Card className="xl:col-span-7 shadow-xl border-border/50 bg-card/60 backdrop-blur-xl flex flex-col justify-between overflow-hidden">
          <CardHeader className="bg-gradient-to-b from-muted/50 to-transparent p-5 sm:p-6 border-b border-border/50">
            <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl font-bold">
              <ShoppingCart className="w-6 h-6 text-primary" />
              Storefront Catalog
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">Add items to your cart to simulate an incoming customer order burst.</CardDescription>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-6 flex-1 overflow-y-auto">
            
            <div className="space-y-4">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Featured Products</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {storefrontProducts.map((p) => {
                  const qty = cart[p.id] || 0;
                  return (
                    <div key={p.id} className="flex flex-col gap-3 p-4 border border-border/50 rounded-xl bg-background/50 hover:bg-muted/20 hover:border-primary/30 transition-all shadow-sm">
                      <div className="flex items-start gap-4">
                        <img src={p.image} alt={p.name} className="w-20 h-20 rounded-lg object-cover shadow-sm border border-border/50" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm sm:text-base font-bold text-foreground leading-tight">{p.name}</p>
                          <p className="text-sm font-black mt-1">${p.price}</p>
                          <Badge variant="outline" className="mt-2 text-[10px] text-muted-foreground font-semibold px-2">
                            <Clock className="w-3 h-3 mr-1 inline" /> {p.packingTime}m Pack
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/40">
                        <span className="text-xs font-bold text-muted-foreground">Quantity</span>
                        <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-full border border-border/50">
                          {qty > 0 ? (
                            <>
                              <Button variant="ghost" size="icon" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full hover:bg-background shadow-sm" onClick={() => {
                                  const newQty = qty - 1;
                                  if (newQty === 0) {
                                    const updated = { ...cart };
                                    delete updated[p.id];
                                    setCart(updated);
                                  } else {
                                    setCart({ ...cart, [p.id]: newQty });
                                  }
                                }}>
                                <Minus className="w-3.5 h-3.5" />
                              </Button>
                              <span className="w-6 text-center text-sm font-bold">{qty}</span>
                              <Button variant="ghost" size="icon" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full hover:bg-background shadow-sm" onClick={() => setCart({ ...cart, [p.id]: qty + 1 })}>
                                <Plus className="w-3.5 h-3.5" />
                              </Button>
                            </>
                          ) : (
                            <Button variant="default" size="sm" className="h-8 sm:h-9 px-6 rounded-full text-xs sm:text-sm font-bold shadow-md w-full" onClick={() => setCart({ ...cart, [p.id]: 1 })}>
                              Add to Cart
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {Object.keys(cart).length > 0 && (
              <div className="space-y-4 pt-6 border-t border-dashed border-border/60 animate-in fade-in duration-300">
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 space-y-2">
                  <div className="flex justify-between items-end mb-4">
                    <span className="text-xs font-bold uppercase tracking-widest text-primary">Cart Summary</span>
                    <span className="text-2xl font-black text-foreground">${cartTotalPrice}</span>
                  </div>
                  <div className="flex justify-between text-sm sm:text-base font-medium text-muted-foreground border-t border-primary/10 pt-3">
                    <span>Base Packing Time (Calculated)</span>
                    <span className="font-bold text-foreground">{cartBurstTime} minutes</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-muted/20 p-4 sm:p-5 rounded-xl border border-border/50">
                  <div className="space-y-2">
                    <Label htmlFor="checkout-at" className="text-xs font-bold uppercase text-muted-foreground">Order Time (AT)</Label>
                    <Input id="checkout-at" type="number" min={0} value={checkoutArrivalTime} onChange={(e) => setCheckoutArrivalTime(Math.max(0, Number(e.target.value)))} className="h-12 text-base font-mono bg-background/80 rounded-lg border-border/50 shadow-inner" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="checkout-bt" className="text-xs font-bold uppercase text-primary">Override Burst (BT)</Label>
                    <Input id="checkout-bt" type="number" min={1} value={checkoutBurstTime} onChange={(e) => setCheckoutBurstTime(Math.max(1, Number(e.target.value)))} className="h-12 text-base font-mono bg-background/80 rounded-lg border-primary/30 shadow-inner ring-1 ring-primary/20" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="checkout-priority" className="text-xs font-bold uppercase text-muted-foreground">VIP Tier (Priority)</Label>
                    <Select value={String(selectedPriority)} onValueChange={(val) => setSelectedPriority(Number(val))}>
                      <SelectTrigger id="checkout-priority" className="h-12 text-sm bg-background/80 rounded-lg border-border/50 shadow-inner">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Platinum (Priority 1)</SelectItem>
                        <SelectItem value="2">Gold (Priority 2)</SelectItem>
                        <SelectItem value="3">Silver (Priority 3)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="bg-muted/40 p-5 sm:p-6 border-t border-border/50">
            <Button onClick={handleCheckout} disabled={Object.keys(cart).length === 0} size="lg" className="w-full h-14 text-base font-bold shadow-lg rounded-xl gap-3 transition-all hover:scale-[1.01] hover:shadow-primary/20">
              <ShoppingCart className="w-5 h-5" /> Place Order & Send to Queue
            </Button>
          </CardFooter>
        </Card>

        {/* ==========================================
            WAREHOUSE QUEUE & CONCEPTS
            ========================================== */}
        <div className="xl:col-span-5 flex flex-col gap-8">
          <Card className="shadow-xl border-border/50 bg-card/60 backdrop-blur-xl flex flex-col overflow-hidden flex-1 min-h-[400px]">
            <CardHeader className="bg-gradient-to-b from-muted/50 to-transparent p-5 sm:p-6 border-b border-border/50">
              <CardTitle className="flex items-center gap-2 text-xl font-bold">
                <Layers className="w-5 h-5 text-primary" />
                Fulfillment Queue
              </CardTitle>
              <CardDescription>Orders waiting for CPU processing.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 overflow-y-auto max-h-[400px]">
              <Table>
                <TableHeader className="bg-muted/80 sticky top-0 z-10 backdrop-blur-md">
                  <TableRow className="hover:bg-transparent border-b-border/50">
                    <TableHead className="px-4 sm:px-6 py-4 text-xs font-bold uppercase tracking-wider">Order ID</TableHead>
                    <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-center">Arrival</TableHead>
                    <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-center">Burst</TableHead>
                    <TableHead className="py-4 text-xs font-bold uppercase tracking-wider">Tier</TableHead>
                    <TableHead className="text-right px-4 sm:px-6 py-4 text-xs font-bold uppercase tracking-wider"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {orders.map((o) => (
                      <motion.tr 
                        key={o.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="group border-b border-border/40 hover:bg-muted/30 transition-colors"
                      >
                        <TableCell className="font-bold px-4 sm:px-6 py-4 font-mono text-xs sm:text-sm">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full shadow-sm bg-gradient-to-br ${getColorsForOrderId(o.id)}`} />
                            {o.id}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs sm:text-sm text-muted-foreground text-center">{o.arrivalTime}m</TableCell>
                        <TableCell className="font-mono text-xs sm:text-sm text-muted-foreground text-center">{o.burstTime}m</TableCell>
                        <TableCell className="py-4">
                          <Badge variant={o.priority === 1 ? "default" : o.priority === 2 ? "secondary" : "outline"} className="px-2.5 py-0.5 rounded-full shadow-sm font-bold tracking-wide text-[10px] sm:text-xs whitespace-nowrap">
                            {o.tier}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right px-4 sm:px-6 py-4">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-full transition-all" onClick={() => handleRemoveOrder(o.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {orders.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="h-40 text-center text-muted-foreground font-medium">
                        Queue is empty. Place an order from the catalog.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-border/50 bg-card/60 backdrop-blur-xl">
            <CardHeader className="bg-gradient-to-b from-muted/50 to-transparent p-5 border-b border-border/50">
              <CardTitle className="flex items-center gap-2 text-lg font-bold">
                <Cpu className="w-5 h-5 text-primary" /> Concept Translation
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:mt-0">
                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                  {mathMarkdown}
                </ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ==========================================
          GANTT CHART & METRICS
          ========================================== */}
      <Card className="shadow-2xl border-border/50 overflow-hidden relative bg-card/80 backdrop-blur-2xl mt-12">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-background pointer-events-none" />
        <CardHeader className="relative p-6 sm:p-8 border-b border-border/50 bg-muted/20">
          <CardTitle className="flex flex-col xl:flex-row xl:items-center justify-between text-2xl sm:text-3xl font-black tracking-tight gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 sm:p-3 bg-primary/10 rounded-xl text-primary">
                <BarChart3 className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              Timeline Simulation Engine
            </div>
            
            {/* Algorithm & Quantum Chooser */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full xl:w-auto overflow-x-auto pb-2 sm:pb-0">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto shrink-0">
                <TabsList className="inline-flex w-max sm:w-auto h-auto p-1.5 bg-background/50 border border-border/50 rounded-xl shadow-inner">
                  <TabsTrigger value="fcfs" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md text-xs sm:text-sm font-bold py-2 px-4 whitespace-nowrap transition-all">FCFS</TabsTrigger>
                  <TabsTrigger value="sjf" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md text-xs sm:text-sm font-bold py-2 px-4 whitespace-nowrap transition-all">SJF</TabsTrigger>
                  <TabsTrigger value="priority" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md text-xs sm:text-sm font-bold py-2 px-4 whitespace-nowrap transition-all">Priority</TabsTrigger>
                  <TabsTrigger value="rr" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md text-xs sm:text-sm font-bold py-2 px-4 whitespace-nowrap transition-all">Round Robin</TabsTrigger>
                </TabsList>
              </Tabs>
              
              {/* Dynamic Time Quantum Input */}
              <AnimatePresence>
                {activeTab === "rr" && (
                  <motion.div 
                    initial={{ opacity: 0, width: 0, scale: 0.9 }}
                    animate={{ opacity: 1, width: "auto", scale: 1 }}
                    exit={{ opacity: 0, width: 0, scale: 0.9 }}
                    className="flex items-center gap-2 bg-background border border-primary/30 rounded-xl p-1.5 shadow-inner shrink-0"
                  >
                    <Settings2 className="w-4 h-4 text-primary ml-2 hidden sm:block" />
                    <Label className="text-xs font-bold text-muted-foreground whitespace-nowrap px-1">Quantum (Q):</Label>
                    <Input 
                      type="number" 
                      min={1} 
                      value={timeQuantum} 
                      onChange={(e) => setTimeQuantum(Math.max(1, Number(e.target.value)))}
                      className="w-16 h-8 text-center text-sm font-bold bg-muted/50 border-none"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </CardTitle>
          <CardDescription className="text-base sm:text-lg font-medium mt-2">Watch how your chosen OS algorithm handles the fulfillment pipeline in real-time.</CardDescription>
        </CardHeader>
        
        <CardContent className="relative p-6 sm:p-8">
            <motion.div 
              key={`${activeTab}-${timeQuantum}`} // Forces re-animation when quantum changes
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="space-y-8"
            >
              <div className="bg-background/80 border border-border rounded-2xl p-6 shadow-inner">
                <h3 className="text-lg font-bold tracking-tight flex items-center gap-2 mb-6">
                  <Clock className="w-5 h-5 text-primary" /> Live Gantt Chart
                </h3>
                
                {steps.length === 0 ? (
                  <div className="h-40 flex items-center justify-center text-muted-foreground font-medium border-2 border-dashed border-border/60 rounded-xl bg-muted/10">
                    Awaiting orders to generate timeline...
                  </div>
                ) : (
                  <div className="w-full overflow-x-auto pb-8">
                    <div className="min-w-[800px] w-full space-y-6">
                      
                      {/* The Gantt Bar */}
                      <div className="relative h-28 bg-muted/40 rounded-2xl overflow-hidden flex border border-border shadow-inner p-1 gap-1">
                        <AnimatePresence>
                          {steps.map((step, idx) => {
                            const width = ((step.endTime - step.startTime) / maxTime) * 100;
                            return (
                              <motion.div
                                key={`${step.orderId}-${idx}`}
                                initial={{ width: 0, opacity: 0 }}
                                animate={{ width: `${width}%`, opacity: 1 }}
                                transition={{ duration: 0.6, delay: idx * 0.1, ease: "easeOut" }}
                                className={`h-full rounded-xl flex flex-col items-center justify-center text-white font-black shadow-md bg-gradient-to-br ${getColorsForOrderId(step.orderId)} hover:brightness-110 transition-all cursor-crosshair relative group`}
                              >
                                <span className="drop-shadow-md text-xs sm:text-sm z-10">{step.orderId}</span>
                                <span className="text-xs font-bold opacity-90 mt-1 bg-black/20 px-2 py-0.5 rounded-full z-10">{step.endTime - step.startTime}m</span>
                                
                                <div className="absolute opacity-0 group-hover:opacity-100 bg-black/90 text-white text-[10px] sm:text-xs rounded px-2 py-1 -top-8 whitespace-nowrap transition-opacity pointer-events-none z-20">
                                  {step.startTime}m → {step.endTime}m
                                </div>
                              </motion.div>
                            );
                          })}
                        </AnimatePresence>
                      </div>
                      
                      {/* The Time Scrubber Line */}
                      <div className="relative h-8 w-full text-xs font-bold text-muted-foreground px-1">
                        {Array.from({ length: maxTime + 1 }).map((_, i) => (
                          <div key={i} className="absolute transform -translate-x-1/2 flex flex-col items-center" style={{ left: `${(i / maxTime) * 100}%` }}>
                            <div className="h-3 w-0.5 bg-border rounded-full mb-1"></div>
                            <span className="bg-background px-1">{i}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {metrics.length > 0 && (
                <div className="bg-background/80 border border-border rounded-2xl overflow-hidden shadow-inner">
                  <div className="overflow-x-auto">
                    <Table className="min-w-[600px]">
                      <TableHeader className="bg-muted/50">
                        <TableRow className="hover:bg-transparent border-b-border/50">
                          <TableHead className="px-6 py-4 text-xs sm:text-sm font-bold uppercase tracking-wider">Order ID</TableHead>
                          <TableHead className="text-right py-4 text-xs sm:text-sm font-bold uppercase tracking-wider">Completion Time (CT)</TableHead>
                          <TableHead className="text-right py-4 text-xs sm:text-sm font-bold uppercase tracking-wider">Turnaround (TAT)</TableHead>
                          <TableHead className="text-right px-6 py-4 text-xs sm:text-sm font-bold uppercase tracking-wider">Wait Time (WT)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {metrics.map((m) => (
                          <TableRow key={m.id} className="hover:bg-muted/30 border-b-border/40">
                            <TableCell className="font-bold px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full bg-gradient-to-br shadow-sm ${getColorsForOrderId(m.id)}`} />
                                <span className="text-sm font-mono">{m.id}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm text-muted-foreground">{m.completionTime}m</TableCell>
                            <TableCell className="text-right font-mono text-sm text-muted-foreground">{m.turnaroundTime}m</TableCell>
                            <TableCell className="text-right font-mono px-6 py-4 text-sm text-muted-foreground">{m.waitingTime}m</TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-primary/5">
                          <TableCell className="px-6 py-5 text-sm font-black text-primary">System Average</TableCell>
                          <TableCell className="text-right">-</TableCell>
                          <TableCell className="text-right font-mono text-sm sm:text-base font-black text-primary">
                            {(metrics.reduce((acc, m) => acc + m.turnaroundTime, 0) / metrics.length).toFixed(2)}m
                          </TableCell>
                          <TableCell className="text-right font-mono px-6 py-5 text-sm sm:text-base font-black text-primary">
                            {(metrics.reduce((acc, m) => acc + m.waitingTime, 0) / metrics.length).toFixed(2)}m
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </motion.div>
        </CardContent>
      </Card>
    </div>
  );
}