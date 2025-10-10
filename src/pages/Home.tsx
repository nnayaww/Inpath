import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, LayoutDashboard } from "lucide-react";
import Logo from "@/components/Logo";

const Home = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-6">
      <div className="w-full max-w-3xl animate-slide-up">
        <div className="flex flex-col items-center mb-8">
          <div className="w-24 h-24 rounded-2xl bg-card flex items-center justify-center shadow-glow mb-4">
            <Logo className="w-20 h-20 object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Inpath Technologies</h1>
          <p className="text-muted-foreground">Choose a workspace</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 border-border/50 hover:border-primary/50 transition-all cursor-pointer" onClick={() => navigate("/login")}> 
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Admin</h2>
            </div>
            <p className="text-sm text-muted-foreground">Manage employees, schedules, and performance.</p>
            <Button className="mt-4" onClick={(e) => { e.stopPropagation(); navigate("/login"); }}>Go to Admin</Button>
          </Card>
          <Card className="p-6 border-border/50 hover:border-secondary/50 transition-all cursor-pointer" onClick={() => navigate("/login")}> 
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-secondary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Employee</h2>
            </div>
            <p className="text-sm text-muted-foreground">View your dashboard, activity, and leaves.</p>
            <Button variant="secondary" className="mt-4" onClick={(e) => { e.stopPropagation(); navigate("/login"); }}>Go to Employee</Button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Home;


