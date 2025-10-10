import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Users, Mail, Phone } from "lucide-react";

const Team = () => {
  const navigate = useNavigate();

  const teamMembers = [
    { name: "Sarah Johnson", role: "Manager", department: "Operations", status: "online" },
    { name: "Michael Chen", role: "Team Lead", department: "Sales", status: "online" },
    { name: "Emily Rodriguez", role: "Senior Associate", department: "Operations", status: "away" },
    { name: "David Kim", role: "Associate", department: "Sales", status: "offline" },
    { name: "Jessica Brown", role: "Specialist", department: "Support", status: "online" },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-primary";
      case "away":
        return "bg-accent";
      default:
        return "bg-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-accent/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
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
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-accent to-primary shadow-glow animate-glow-pulse mb-4">
              <Users className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Team Directory</h1>
            <p className="text-muted-foreground">Connect with your colleagues</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teamMembers.map((member, index) => (
              <Card
                key={index}
                className="border-border/50 rounded-2xl p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-glow"
              >
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center text-white text-lg font-bold">
                      {member.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div
                      className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-card ${getStatusColor(
                        member.status
                      )}`}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground">{member.name}</h3>
                    <p className="text-sm text-muted-foreground mb-1">{member.role}</p>
                    <span className="inline-block px-2 py-1 rounded-lg text-xs font-medium bg-muted text-foreground">
                      {member.department}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1 rounded-xl gap-2">
                    <Mail className="w-4 h-4" />
                    Email
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 rounded-xl gap-2">
                    <Phone className="w-4 h-4" />
                    Call
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Team;
