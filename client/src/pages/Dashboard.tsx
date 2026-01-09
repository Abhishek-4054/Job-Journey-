import { useApplications, useCreateApplication, useUpdateApplication, useDeleteApplication } from "@/hooks/use-applications";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, Search, Briefcase, Calendar, MapPin, ExternalLink, 
  MoreVertical, Pencil, Trash2, Filter, AlertCircle, TrendingUp,
  Star, Mail, User, DollarSign, Download, Settings, LayoutDashboard,
  LogOut, Menu, Loader2 as LucideLoader2
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { ApplicationForm } from "@/components/ApplicationForm";
import { useState, useMemo } from "react";
import { format, differenceInDays, parseISO } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { type JobApplication } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// --- Sub-components ---

function StatsCard({ title, value, icon: Icon, colorClass, trend }: { title: string, value: number, icon: any, colorClass: string, trend?: string }) {
  return (
    <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-card">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold font-display">{value}</h3>
              {trend && <span className="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">{trend}</span>}
            </div>
          </div>
          <div className={`p-3 rounded-2xl ${colorClass} shadow-sm`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// --- Main Dashboard Page ---

export default function Dashboard() {
  const { data: applications, isLoading, error } = useApplications();
  const createMutation = useCreateApplication();
  const updateMutation = useUpdateApplication();
  const deleteMutation = useDeleteApplication();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "list">("dashboard");

  // Derived state
  const stats = useMemo(() => {
    if (!applications) return { total: 0, applied: 0, interview: 0, offer: 0, rejected: 0 };
    return {
      total: applications.length,
      applied: applications.filter(a => a.status === "Applied").length,
      interview: applications.filter(a => a.status === "Interview").length,
      offer: applications.filter(a => a.status === "Offer").length,
      rejected: applications.filter(a => a.status === "Rejected").length,
    };
  }, [applications]);

  const chartData = useMemo(() => {
    if (!applications) return [];
    return [
      { name: "Applied", value: stats.applied, color: "hsl(var(--status-applied))" },
      { name: "Interview", value: stats.interview, color: "hsl(var(--status-interview))" },
      { name: "Offer", value: stats.offer, color: "hsl(var(--status-offer))" },
      { name: "Rejected", value: stats.rejected, color: "hsl(var(--status-rejected))" },
    ].filter(d => d.value > 0);
  }, [stats]);

  const filteredApplications = useMemo(() => {
    if (!applications) return [];
    return applications
      .filter(app => {
        const matchesSearch = 
          app.companyName.toLowerCase().includes(search.toLowerCase()) || 
          app.jobTitle.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "All" || app.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => new Date(b.applicationDate).getTime() - new Date(a.applicationDate).getTime());
  }, [applications, search, statusFilter]);

  const exportToCSV = () => {
    if (!applications || applications.length === 0) return;
    const headers = ["Company", "Title", "Location", "Date", "Status", "Salary", "Notes"];
    const rows = applications.map(a => [
      `"${a.companyName}"`, `"${a.jobTitle}"`, `"${a.jobLocation}"`, a.applicationDate, a.status, `"${a.salary || ""}"`, `"${(a.notes || "").replace(/\n/g, ' ')}"`
    ]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `job_applications_${format(new Date(), "yyyy-MM-dd")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleFavorite = (app: JobApplication) => {
    updateMutation.mutate({ id: app.id, isFavorite: !app.isFavorite });
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center"><LucideLoader2 className="animate-spin text-primary w-8 h-8" /></div>;

  const editingApplication = applications?.find(a => a.id === editingId);

  return (
    <div className="flex min-h-screen bg-slate-50/50 dark:bg-slate-950/50">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6 space-y-8">
        <div className="flex items-center gap-3 px-2">
          <div className="bg-primary p-2 rounded-xl text-primary-foreground shadow-lg shadow-primary/20">
            <Briefcase className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold font-display tracking-tight">Hired.ai</h1>
        </div>

        <nav className="flex-1 space-y-1">
          <Button 
            variant={activeTab === "dashboard" ? "secondary" : "ghost"} 
            className="w-full justify-start font-medium"
            onClick={() => setActiveTab("dashboard")}
          >
            <LayoutDashboard className="w-4 h-4 mr-3" /> Dashboard
          </Button>
          <Button 
            variant={activeTab === "list" ? "secondary" : "ghost"} 
            className="w-full justify-start font-medium"
            onClick={() => setActiveTab("list")}
          >
            <Filter className="w-4 h-4 mr-3" /> Applications
          </Button>
          <Button variant="ghost" className="w-full justify-start font-medium text-muted-foreground">
            <Settings className="w-4 h-4 mr-3" /> Settings
          </Button>
        </nav>

        <Card className="bg-primary/5 border-none p-4">
          <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Pro Tip</p>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-snug">
            Update your status regularly to keep your metrics accurate.
          </p>
        </Card>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="px-6 py-4 flex items-center justify-between border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
          <div className="lg:hidden flex items-center gap-3">
            <Menu className="w-6 h-6" />
            <h1 className="text-lg font-bold font-display">Hired.ai</h1>
          </div>
          <div className="hidden lg:block">
            <h2 className="text-sm font-medium text-muted-foreground">Welcome back, Career Navigator</h2>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={exportToCSV} className="hidden sm:flex">
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="shadow-md">
                  <Plus className="w-4 h-4 mr-2" /> New Job
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] rounded-3xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-display">Track New Job</DialogTitle>
                  <DialogDescription>Add details about your latest application.</DialogDescription>
                </DialogHeader>
                <ApplicationForm mode="create" onSubmit={(d) => createMutation.mutate(d, { onSuccess: () => setIsCreateOpen(false) })} isPending={createMutation.isPending} />
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-8">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" ? (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8 max-w-7xl mx-auto"
              >
                {/* Stats Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatsCard title="Total Applied" value={stats.total} icon={Briefcase} colorClass="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10" trend="+2 this week" />
                  <StatsCard title="Interviews" value={stats.interview} icon={Calendar} colorClass="bg-violet-50 text-violet-600 dark:bg-violet-500/10" />
                  <StatsCard title="Offers" value={stats.offer} icon={Star} colorClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10" />
                  <StatsCard title="Rejected" value={stats.rejected} icon={AlertCircle} colorClass="bg-rose-50 text-rose-600 dark:bg-rose-500/10" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card className="lg:col-span-2 border-none shadow-sm bg-white dark:bg-slate-900">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">Recent Applications</CardTitle>
                        <CardDescription>Your latest job hunt activities</CardDescription>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setActiveTab("list")}>View all</Button>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {filteredApplications.slice(0, 5).map(app => (
                          <div key={app.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                {app.companyName[0]}
                              </div>
                              <div>
                                <p className="font-semibold text-sm">{app.companyName}</p>
                                <p className="text-xs text-muted-foreground">{app.jobTitle}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <StatusBadge status={app.status} className="scale-90" />
                              <p className="text-xs text-muted-foreground hidden sm:block">{format(parseISO(app.applicationDate), "MMM d")}</p>
                            </div>
                          </div>
                        ))}
                        {filteredApplications.length === 0 && <p className="text-center text-muted-foreground py-8">No applications yet.</p>}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-none shadow-sm bg-white dark:bg-slate-900">
                    <CardHeader>
                      <CardTitle className="text-lg">Pipeline Health</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[240px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                              {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                            </Pie>
                            <RechartsTooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 space-y-2">
                        {chartData.map(item => (
                          <div key={item.name} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                              <span className="text-muted-foreground">{item.name}</span>
                            </div>
                            <span className="font-bold">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="list"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-7xl mx-auto space-y-6"
              >
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border">
                  <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Filter by company or role..." className="pl-10 h-10 bg-slate-50 dark:bg-slate-950 border-none" value={search} onChange={e => setSearch(e.target.value)} />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[180px] h-10 bg-slate-50 dark:bg-slate-950 border-none">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Status</SelectItem>
                      <SelectItem value="Applied">Applied</SelectItem>
                      <SelectItem value="Interview">Interview</SelectItem>
                      <SelectItem value="Offer">Offer</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredApplications.map(app => (
                    <motion.div key={app.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                      <Card className="group border-none shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden bg-white dark:bg-slate-900 relative">
                        <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <CardTitle className="text-xl font-display">{app.companyName}</CardTitle>
                              <CardDescription className="text-slate-500 font-medium">{app.jobTitle}</CardDescription>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className={cn("h-8 w-8 rounded-full", app.isFavorite && "text-amber-500 bg-amber-50")}
                              onClick={() => toggleFavorite(app)}
                            >
                              <Star className={cn("w-4 h-4", app.isFavorite && "fill-current")} />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex items-center justify-between">
                            <StatusBadge status={app.status} />
                            <p className="text-xs font-medium text-slate-400 flex items-center">
                              <Calendar className="w-3 h-3 mr-1" /> {format(parseISO(app.applicationDate), "MMM d, yyyy")}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center text-slate-500 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                              <MapPin className="w-3 h-3 mr-2 text-primary" /> {app.jobLocation}
                            </div>
                            <div className="flex items-center text-slate-500 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                              <DollarSign className="w-3 h-3 mr-2 text-emerald-500" /> {app.salary || "N/A"}
                            </div>
                          </div>

                          {app.tags && app.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {app.tags.map(tag => (
                                <Badge key={tag} variant="secondary" className="text-[10px] py-0 font-semibold uppercase tracking-wider bg-primary/5 text-primary border-none">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}

                          <div className="flex gap-2 pt-2">
                            <Button variant="outline" size="sm" className="flex-1" onClick={() => setEditingId(app.id)}>
                              Details
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="icon" className="h-9 w-9">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                  <a href={app.jobLink || "#"} target="_blank" rel="noreferrer" className="cursor-pointer w-full flex items-center">
                                    <ExternalLink className="w-4 h-4 mr-2" /> View Listing
                                  </a>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-rose-500 focus:text-rose-500" onClick={() => deleteMutation.mutate(app.id)}>
                                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                  {filteredApplications.length === 0 && (
                    <div className="col-span-full text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed">
                      <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <h3 className="text-lg font-bold">No jobs found</h3>
                      <p className="text-muted-foreground">Try clearing your filters or add a new job.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Shared Dialog for Edit */}
      <Dialog open={!!editingId} onOpenChange={(open) => !open && setEditingId(null)}>
        <DialogContent className="sm:max-w-[600px] rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display">Application Details</DialogTitle>
            <DialogDescription>Update tracking information for this role.</DialogDescription>
          </DialogHeader>
          {editingApplication && (
            <ApplicationForm 
              mode="edit" 
              defaultValues={editingApplication} 
              onSubmit={(d) => updateMutation.mutate({ id: editingId!, ...d }, { onSuccess: () => setEditingId(null) })} 
              isPending={updateMutation.isPending} 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
