import { useApplications, useCreateApplication, useUpdateApplication, useDeleteApplication } from "@/hooks/use-applications";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, Search, Briefcase, Calendar, MapPin, ExternalLink, 
  MoreVertical, Pencil, Trash2, Filter, AlertCircle, TrendingUp 
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { ApplicationForm } from "@/components/ApplicationForm";
import { useState, useMemo } from "react";
import { format, differenceInDays, parseISO } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { type JobApplication } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// --- Sub-components for Dashboard ---

function StatsCard({ title, value, icon: Icon, colorClass }: { title: string, value: number, icon: any, colorClass: string }) {
  return (
    <Card className="overflow-hidden border-none shadow-md bg-white dark:bg-card">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <h3 className="text-3xl font-bold mt-2 font-display">{value}</h3>
          </div>
          <div className={`p-3 rounded-xl ${colorClass}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  if (data.every(d => d.value === 0)) {
    return (
      <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
        No data to display
      </div>
    );
  }

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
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

  // Derived state
  const stats = useMemo(() => {
    if (!applications) return { total: 0, applied: 0, interview: 0, offer: 0 };
    return {
      total: applications.length,
      applied: applications.filter(a => a.status === "Applied").length,
      interview: applications.filter(a => a.status === "Interview").length,
      offer: applications.filter(a => a.status === "Offer").length,
    };
  }, [applications]);

  const chartData = useMemo(() => {
    if (!applications) return [];
    const counts = applications.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return [
      { name: "Applied", value: counts["Applied"] || 0, color: "hsl(221, 83%, 53%)" },
      { name: "Interview", value: counts["Interview"] || 0, color: "hsl(262, 83%, 58%)" },
      { name: "Offer", value: counts["Offer"] || 0, color: "hsl(142, 71%, 45%)" },
      { name: "Rejected", value: counts["Rejected"] || 0, color: "hsl(0, 84%, 60%)" },
      { name: "On Hold", value: counts["On Hold"] || 0, color: "hsl(35, 92%, 50%)" },
    ].filter(d => d.value > 0);
  }, [applications]);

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

  // Handlers
  const handleCreate = (data: any) => {
    createMutation.mutate(data, {
      onSuccess: () => setIsCreateOpen(false),
    });
  };

  const handleUpdate = (data: any) => {
    if (!editingId) return;
    updateMutation.mutate({ id: editingId, ...data }, {
      onSuccess: () => setEditingId(null),
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this application?")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-background">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-primary/20 rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-destructive">
        Error loading applications. Please refresh.
      </div>
    );
  }

  const editingApplication = applications?.find(a => a.id === editingId);

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-background pb-20 font-sans">
      {/* Navbar */}
      <div className="glass-panel px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-lg text-primary-foreground">
              <Briefcase className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold font-display tracking-tight">JobTrack</h1>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
                <Plus className="w-4 h-4 mr-2" />
                New Application
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Add New Application</DialogTitle>
                <DialogDescription>Track a new job opportunity.</DialogDescription>
              </DialogHeader>
              <ApplicationForm 
                mode="create" 
                onSubmit={handleCreate} 
                isPending={createMutation.isPending} 
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold font-display text-gray-900 dark:text-white">Dashboard</h2>
            <p className="text-muted-foreground mt-1">Track, manage, and analyze your job search progress.</p>
          </div>
          <div className="text-sm text-muted-foreground bg-white dark:bg-card px-4 py-2 rounded-full border shadow-sm">
            {format(new Date(), "EEEE, MMMM do, yyyy")}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard 
            title="Total Applications" 
            value={stats.total} 
            icon={Briefcase} 
            colorClass="bg-blue-100 text-blue-600 dark:bg-blue-500/20" 
          />
          <StatsCard 
            title="In Progress" 
            value={stats.applied + stats.interview} 
            icon={TrendingUp} 
            colorClass="bg-purple-100 text-purple-600 dark:bg-purple-500/20" 
          />
          <StatsCard 
            title="Interviews" 
            value={stats.interview} 
            icon={Calendar} 
            colorClass="bg-amber-100 text-amber-600 dark:bg-amber-500/20" 
          />
          <StatsCard 
            title="Offers" 
            value={stats.offer} 
            icon={AlertCircle} 
            colorClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20" 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main List Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-card p-4 rounded-xl border shadow-sm">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search companies or roles..." 
                  className="pl-9 bg-gray-50/50 border-gray-200 dark:bg-background/50"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="w-full sm:w-[180px]">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full">
                    <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                    <SelectValue placeholder="Filter Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Statuses</SelectItem>
                    <SelectItem value="Applied">Applied</SelectItem>
                    <SelectItem value="Interview">Interview</SelectItem>
                    <SelectItem value="Offer">Offer</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Application List */}
            <div className="space-y-4">
              <AnimatePresence>
                {filteredApplications.map((app) => {
                  const isStale = app.status === "Applied" && differenceInDays(new Date(), parseISO(app.applicationDate)) > 7;

                  return (
                    <motion.div
                      key={app.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card className="hover:shadow-lg transition-all border-border/60 hover:border-primary/50 group bg-white dark:bg-card">
                        <CardContent className="p-6">
                          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-3 flex-wrap">
                                <h3 className="text-lg font-bold font-display group-hover:text-primary transition-colors">
                                  {app.companyName}
                                </h3>
                                <StatusBadge status={app.status} />
                                {isStale && (
                                  <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full flex items-center border border-amber-100">
                                    <AlertCircle className="w-3 h-3 mr-1" /> Follow up?
                                  </span>
                                )}
                              </div>
                              <p className="font-medium text-gray-700 dark:text-gray-300">{app.jobTitle}</p>
                              
                              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-2">
                                <div className="flex items-center">
                                  <MapPin className="w-3.5 h-3.5 mr-1.5" />
                                  {app.jobLocation}
                                </div>
                                <div className="flex items-center">
                                  <Calendar className="w-3.5 h-3.5 mr-1.5" />
                                  Applied {format(parseISO(app.applicationDate), "MMM d, yyyy")}
                                </div>
                                {app.jobLink && (
                                  <a 
                                    href={app.jobLink} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center hover:text-primary hover:underline"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                                    Job Description
                                  </a>
                                )}
                              </div>

                              {app.notes && (
                                <div className="mt-4 p-3 bg-gray-50 dark:bg-muted/50 rounded-lg text-sm text-gray-600 dark:text-gray-400 border border-border/50">
                                  <p className="line-clamp-2">{app.notes}</p>
                                </div>
                              )}
                            </div>

                            <div className="flex sm:flex-col gap-2">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => setEditingId(app.id)}>
                                    <Pencil className="w-4 h-4 mr-2" /> Edit Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    className="text-destructive focus:text-destructive"
                                    onClick={() => handleDelete(app.id)}
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              
              {filteredApplications.length === 0 && (
                <div className="text-center py-16 bg-white dark:bg-card rounded-2xl border border-dashed border-border">
                  <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Briefcase className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">No applications found</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                    {search ? "Try adjusting your search filters." : "Start tracking your journey by adding your first application."}
                  </p>
                  {!search && (
                    <Button onClick={() => setIsCreateOpen(true)} className="mt-6">
                      Add First Application
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar / Charts Column */}
          <div className="space-y-6">
            <Card className="bg-white dark:bg-card border-none shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Application Status</CardTitle>
                <CardDescription>Breakdown of your current pipeline</CardDescription>
              </CardHeader>
              <CardContent>
                <StatusChart data={chartData} />
                <div className="mt-4 space-y-2">
                  {chartData.map((item) => (
                    <div key={item.name} className="flex justify-between items-center text-sm">
                      <div className="flex items-center">
                        <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: item.color }} />
                        <span className="text-muted-foreground">{item.name}</span>
                      </div>
                      <span className="font-medium font-mono">{item.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 shadow-none">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/20 rounded-xl text-primary">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-primary mb-1">Stay Consistent!</h4>
                    <p className="text-sm text-primary/80 leading-relaxed">
                      "Success is the sum of small efforts, repeated day in and day out."
                    </p>
                    <p className="text-xs text-primary/60 mt-2 font-medium">- Robert Collier</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Edit Dialog - Rendered here to keep DOM clean */}
      <Dialog open={!!editingId} onOpenChange={(open) => !open && setEditingId(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Application</DialogTitle>
            <DialogDescription>Update the details of your application.</DialogDescription>
          </DialogHeader>
          {editingApplication && (
            <ApplicationForm 
              mode="edit" 
              defaultValues={editingApplication}
              onSubmit={handleUpdate} 
              isPending={updateMutation.isPending} 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
