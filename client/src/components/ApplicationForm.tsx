import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertJobApplicationSchema, type InsertJobApplication, type JobApplication } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";

interface ApplicationFormProps {
  defaultValues?: Partial<InsertJobApplication>;
  onSubmit: (data: InsertJobApplication) => void;
  isPending: boolean;
  mode: "create" | "edit";
}

export function ApplicationForm({ defaultValues, onSubmit, isPending, mode }: ApplicationFormProps) {
  const [tagInput, setTagInput] = useState("");
  
  const form = useForm<InsertJobApplication>({
    resolver: zodResolver(insertJobApplicationSchema),
    defaultValues: {
      companyName: "",
      jobTitle: "",
      jobLocation: "Remote",
      jobLink: "",
      applicationDate: new Date().toISOString().split("T")[0],
      status: "Applied",
      notes: "",
      salary: "",
      tags: [],
      hrContactName: "",
      hrContactEmail: "",
      isFavorite: false,
      ...defaultValues,
    },
  });

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        ...defaultValues,
        applicationDate: defaultValues.applicationDate 
          ? new Date(defaultValues.applicationDate).toISOString().split("T")[0] 
          : new Date().toISOString().split("T")[0],
      });
    }
  }, [defaultValues, form]);

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      const currentTags = form.getValues("tags") || [];
      if (!currentTags.includes(tagInput.trim())) {
        form.setValue("tags", [...currentTags, tagInput.trim()]);
      }
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    const currentTags = form.getValues("tags") || [];
    form.setValue("tags", currentTags.filter(t => t !== tag));
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-h-[70vh] overflow-y-auto px-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="companyName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Company</FormLabel>
                <FormControl>
                  <Input placeholder="Apple, Google, etc." className="bg-slate-50 dark:bg-slate-900 border-none h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="jobTitle"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Job Title</FormLabel>
                <FormControl>
                  <Input placeholder="Software Engineer" className="bg-slate-50 dark:bg-slate-900 border-none h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="jobLocation"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Location</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="bg-slate-50 dark:bg-slate-900 border-none h-11">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="On-site">On-site</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="bg-slate-50 dark:bg-slate-900 border-none h-11">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Applied">Applied</SelectItem>
                    <SelectItem value="Interview">Interview</SelectItem>
                    <SelectItem value="Offer">Offer</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="salary"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Salary Range</FormLabel>
                <FormControl>
                  <Input placeholder="$120k - $150k" className="bg-slate-50 dark:bg-slate-900 border-none h-11" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="applicationDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Date Applied</FormLabel>
                <FormControl>
                  <Input type="date" className="bg-slate-50 dark:bg-slate-900 border-none h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="jobLink"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Job Listing URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://linkedin.com/jobs/..." className="bg-slate-50 dark:bg-slate-900 border-none h-11" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-3">
          <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Tags</FormLabel>
          <div className="flex flex-wrap gap-2 mb-2">
            {form.watch("tags")?.map(tag => (
              <Badge key={tag} className="gap-1 bg-primary/10 text-primary hover:bg-primary/20 border-none px-3 py-1">
                {tag}
                <X className="w-3 h-3 cursor-pointer" onClick={() => removeTag(tag)} />
              </Badge>
            ))}
          </div>
          <Input 
            placeholder="Type tag and press Enter (e.g. Dream Company, Referral)" 
            className="bg-slate-50 dark:bg-slate-900 border-none h-11" 
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={addTag}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="hrContactName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">HR Contact</FormLabel>
                <FormControl>
                  <Input placeholder="Recruiter Name" className="bg-slate-50 dark:bg-slate-900 border-none h-11" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="hrContactEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">HR Email</FormLabel>
                <FormControl>
                  <Input placeholder="recruiter@company.com" className="bg-slate-50 dark:bg-slate-900 border-none h-11" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Interview Notes & Feedback</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Record insights, interview questions, or follow-up details..." 
                  className="bg-slate-50 dark:bg-slate-900 border-none min-h-[120px] resize-none"
                  {...field} 
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end pt-4 sticky bottom-0 bg-white dark:bg-slate-900 pb-2">
          <Button type="submit" disabled={isPending} className="w-full sm:w-[200px] h-12 text-md font-bold shadow-lg shadow-primary/20">
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mode === "create" ? "Add to Pipeline" : "Update Details"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
