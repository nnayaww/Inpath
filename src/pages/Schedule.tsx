import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Calendar, Clock } from "lucide-react";

const Schedule = () => {
  const navigate = useNavigate();

  const scheduleData = [
    { day: "Monday", date: "Jan 15", shift: "9:00 AM - 5:00 PM", status: "confirmed" },
    { day: "Tuesday", date: "Jan 16", shift: "9:00 AM - 5:00 PM", status: "confirmed" },
    { day: "Wednesday", date: "Jan 17", shift: "10:00 AM - 6:00 PM", status: "pending" },
    { day: "Thursday", date: "Jan 18", shift: "9:00 AM - 5:00 PM", status: "confirmed" },
    { day: "Friday", date: "Jan 19", shift: "9:00 AM - 3:00 PM", status: "confirmed" },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-secondary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 w-full max-w-4xl animate-slide-up">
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
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-secondary to-primary shadow-glow animate-glow-pulse mb-4">
              <Calendar className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Work Schedule</h1>
            <p className="text-muted-foreground">Your upcoming shifts</p>
          </div>

          <div className="space-y-4">
            {scheduleData.map((item, index) => (
              <Card
                key={index}
                className="border-border/50 rounded-2xl p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-glow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-foreground">{item.day}</h3>
                      <p className="text-sm text-muted-foreground">{item.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-foreground mb-1">{item.shift}</p>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        item.status === "confirmed"
                          ? "bg-primary/10 text-primary"
                          : "bg-accent/10 text-accent"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Button
            variant="outline"
            size="lg"
            className="w-full h-12 text-base font-semibold rounded-xl mt-6 border-border/50"
          >
            Request Time Off
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Schedule;
