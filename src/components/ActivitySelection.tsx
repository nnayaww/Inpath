import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Calendar, Users, BarChart3, Settings, LogOut, Sparkles } from "lucide-react";

interface ActivitySelectionProps {
  onLogout: () => void;
}

export const ActivitySelection = ({ onLogout }: ActivitySelectionProps) => {
  const navigate = useNavigate();
  
  const activities = [
    {
      icon: Clock,
      title: "Clock In/Out",
      description: "Record your work hours",
      color: "from-primary to-accent",
      path: "/clock-in-out",
    },
    {
      icon: Calendar,
      title: "Schedule",
      description: "View your work schedule",
      color: "from-secondary to-primary",
      path: "/schedule",
    },
    {
      icon: Users,
      title: "Team",
      description: "Connect with colleagues",
      color: "from-accent to-primary",
      path: "/team",
    },
    {
      icon: BarChart3,
      title: "Performance",
      description: "Track your metrics",
      color: "from-primary to-secondary",
      path: "/performance",
    },
  ];

  return (
    <div className="w-full max-w-6xl animate-slide-up">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-primary shadow-glow flex items-center justify-center animate-glow-pulse">
            <Sparkles className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Welcome Back!</h1>
            <p className="text-muted-foreground">Select an activity to continue</p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={onLogout}
          className="gap-2 rounded-xl border-border/50 hover:border-destructive hover:text-destructive transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {activities.map((activity, index) => {
          const Icon = activity.icon;
          return (
            <Card
              key={index}
              onClick={() => navigate(activity.path)}
              className="group relative overflow-hidden border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-glow cursor-pointer rounded-2xl"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="p-8">
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${activity.color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {activity.title}
                </h3>
                <p className="text-muted-foreground">{activity.description}</p>
              </div>
              <div className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-5 transition-opacity duration-300" />
            </Card>
          );
        })}
      </div>

      <Card className="border-border/50 rounded-2xl p-6 bg-gradient-subtle">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
              <Settings className="w-6 h-6 text-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Quick Settings</h3>
              <p className="text-sm text-muted-foreground">Manage your preferences</p>
            </div>
          </div>
          <Button variant="ghost" className="rounded-xl">
            Configure
          </Button>
        </div>
      </Card>

      <p className="text-center text-xs text-muted-foreground mt-6">
        © 2025 Stitch. All rights reserved.
      </p>
    </div>
  );
};
