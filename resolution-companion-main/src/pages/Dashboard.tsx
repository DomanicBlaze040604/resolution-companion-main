import { useState, useEffect } from "react";
import {
  Target,
  Plus,
  Trash2,
  TrendingUp,
  Droplets,
  Footprints,
  Scale,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";

interface Profile {
  id: string;
  name: string;
  email: string;
  goal_focus: string;
}

interface Goal {
  id: string;
  name: string;
  type: string;
  target_value: string;
  created_at: string;
}

interface GoalProgress {
  id: string;
  goal_id: string;
  value: string;
  created_at: string;
}

const goalTypes = [
  { value: "weight", label: "Weight", icon: Scale },
  { value: "water", label: "Water Intake", icon: Droplets },
  { value: "steps", label: "Steps", icon: Footprints },
  { value: "habit", label: "Habit", icon: Sparkles },
  { value: "custom", label: "Custom", icon: Target },
];

const goalTypeIcons: Record<string, typeof Scale> = {
  weight: Scale,
  water: Droplets,
  steps: Footprints,
  habit: Sparkles,
  custom: Target,
};

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [progress, setProgress] = useState<Record<string, GoalProgress[]>>({});
  const [loading, setLoading] = useState(true);
  const [isCreatingGoal, setIsCreatingGoal] = useState(false);
  const [newGoalName, setNewGoalName] = useState("");
  const [newGoalType, setNewGoalType] = useState("weight");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [progressDialogOpen, setProgressDialogOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [progressValue, setProgressValue] = useState("");
  const [isAddingProgress, setIsAddingProgress] = useState(false);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);

    // Fetch profile
    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user?.id)
      .maybeSingle();

    if (profileData) {
      setProfile(profileData);
    }

    // Fetch goals
    const { data: goalsData } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user?.id)
      .order("created_at", { ascending: false });

    if (goalsData) {
      setGoals(goalsData);

      // Fetch progress for each goal
      const progressMap: Record<string, GoalProgress[]> = {};
      for (const goal of goalsData) {
        const { data: progressData } = await supabase
          .from("goal_progress")
          .select("*")
          .eq("goal_id", goal.id)
          .order("created_at", { ascending: true });

        if (progressData) {
          progressMap[goal.id] = progressData;
        }
      }
      setProgress(progressMap);
    }

    setLoading(false);
  };

  const handleCreateGoal = async () => {
    if (!newGoalName.trim()) {
      toast.error("Please enter a goal name");
      return;
    }

    setIsCreatingGoal(true);
    const { error } = await supabase.from("goals").insert({
      user_id: user?.id,
      name: newGoalName,
      type: newGoalType,
      target_value: newGoalTarget,
    });

    setIsCreatingGoal(false);

    if (error) {
      toast.error("Failed to create goal");
      return;
    }

    toast.success("Goal created!");
    setNewGoalName("");
    setNewGoalTarget("");
    setCreateDialogOpen(false);
    fetchData();
  };

  const handleDeleteGoal = async (goalId: string) => {
    const { error } = await supabase.from("goals").delete().eq("id", goalId);

    if (error) {
      toast.error("Failed to delete goal");
      return;
    }

    toast.success("Goal deleted");
    fetchData();
  };

  const handleAddProgress = async () => {
    if (!selectedGoal || !progressValue.trim()) {
      toast.error("Please enter a value");
      return;
    }

    setIsAddingProgress(true);
    const { error } = await supabase.from("goal_progress").insert({
      goal_id: selectedGoal.id,
      value: progressValue,
    });

    setIsAddingProgress(false);

    if (error) {
      toast.error("Failed to add progress");
      return;
    }

    toast.success("Progress added!");
    setProgressValue("");
    setProgressDialogOpen(false);
    fetchData();
  };

  const getChartData = (goalId: string) => {
    const goalProgress = progress[goalId] || [];
    return goalProgress.map((p) => ({
      date: format(new Date(p.created_at), "MMM d"),
      value: parseFloat(p.value) || 0,
    }));
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Profile Section */}
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-primary/10 to-accent p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                Welcome back, {profile?.name || "Wellness Warrior"}!
              </h1>
              <p className="text-muted-foreground mt-1">
                {profile?.email} • Goal Focus: {profile?.goal_focus}
              </p>
            </div>
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg">
                  <Plus className="h-4 w-4 mr-2" />
                  New Goal
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Goal</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Goal Name</Label>
                    <Input
                      placeholder="e.g., Lose 10 lbs"
                      value={newGoalName}
                      onChange={(e) => setNewGoalName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Goal Type</Label>
                    <Select value={newGoalType} onValueChange={setNewGoalType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {goalTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Target Value (Optional)</Label>
                    <Input
                      placeholder="e.g., 150 lbs, 8 glasses, 10000 steps"
                      value={newGoalTarget}
                      onChange={(e) => setNewGoalTarget(e.target.value)}
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleCreateGoal}
                    disabled={isCreatingGoal}
                  >
                    {isCreatingGoal ? "Creating..." : "Create Goal"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Goals Section */}
        <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-primary" />
          Your Goals
        </h2>

        {goals.length === 0 ? (
          <div className="rounded-2xl bg-card border border-border p-12 text-center">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Target className="h-8 w-8 text-primary" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              No goals yet
            </h3>
            <p className="text-muted-foreground mb-6">
              Create your first wellness goal to start tracking your progress.
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Goal
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {goals.map((goal) => {
              const Icon = goalTypeIcons[goal.type] || Target;
              const chartData = getChartData(goal.id);
              const latestValue = chartData[chartData.length - 1]?.value;

              return (
                <div
                  key={goal.id}
                  className="rounded-2xl bg-card border border-border p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {goal.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Target: {goal.target_value || "Not set"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {chartData.length > 0 ? (
                    <div className="h-40 mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                          <XAxis
                            dataKey="date"
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={12}
                          />
                          <YAxis
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={12}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "hsl(var(--card))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: "8px",
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="value"
                            stroke="hsl(var(--primary))"
                            strokeWidth={2}
                            dot={{ fill: "hsl(var(--primary))" }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-40 mb-4 flex items-center justify-center bg-muted/30 rounded-xl">
                      <p className="text-muted-foreground text-sm">
                        No progress recorded yet
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    {latestValue !== undefined && (
                      <span className="text-sm text-muted-foreground">
                        Latest: <span className="font-semibold text-foreground">{latestValue}</span>
                      </span>
                    )}
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedGoal(goal);
                        setProgressDialogOpen(true);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Progress
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Progress Dialog */}
        <Dialog open={progressDialogOpen} onOpenChange={setProgressDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Progress to "{selectedGoal?.name}"</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Current Value</Label>
                <Input
                  placeholder="e.g., 155, 8, 9500"
                  value={progressValue}
                  onChange={(e) => setProgressValue(e.target.value)}
                />
              </div>
              <Button
                className="w-full"
                onClick={handleAddProgress}
                disabled={isAddingProgress}
              >
                {isAddingProgress ? "Adding..." : "Add Progress"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}