import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, BarChart3, TrendingUp, Award, Target } from "lucide-react";

const Performance = () => {
  const navigate = useNavigate();

  const metrics = [
    { label: "Attendance Rate", value: "98%", icon: Target, color: "from-primary to-accent" },
    { label: "Productivity Score", value: "92", icon: TrendingUp, color: "from-secondary to-primary" },
    { label: "Tasks Completed", value: "247", icon: Award, color: "from-accent to-secondary" },
  ];

  const recentAchievements = [
    { title: "Perfect Attendance", description: "30 days without absence", date: "Jan 2025" },
    { title: "Top Performer", description: "Highest productivity this quarter", date: "Dec 2024" },
    { title: "Team Player", description: "Helped 15+ colleagues", date: "Dec 2024" },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 w-full max-w-5xl animate-slide-up">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6 gap-2 rounded-xl hover:bg-card"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>

        <div className="bg-card rounded-3xl shadow-card-custom p-8 border border-border/50 backdrop-blur-sm">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary shadow-glow animate-glow-pulse mb-4">
              <BarChart3 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Performance Dashboard</h1>
            <p className="text-muted-foreground">Track your progress and achievements</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {metrics.map((metric, index) => {
              const Icon = metric.icon;
              return (
                <Card
                  key={index}
                  className="border-border/50 rounded-2xl p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-glow"
                >
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${metric.color} mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">{metric.label}</p>
                  <p className="text-3xl font-bold text-foreground">{metric.value}</p>
                </Card>
              );
            })}
          </div>

          <Card className="border-border/50 rounded-2xl p-6 bg-gradient-subtle">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Recent Achievements
            </h2>
            <div className="space-y-4">
              {recentAchievements.map((achievement, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border/50"
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center flex-shrink-0">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{achievement.title}</h3>
                    <p className="text-sm text-muted-foreground">{achievement.description}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{achievement.date}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Performance;
