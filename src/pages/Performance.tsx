import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, BarChart3, TrendingUp, Award, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Performance = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [metrics, setMetrics] = useState({
    attendanceRate: 0,
    totalDays: 0,
    totalHours: 0,
  });
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPerformanceData();

    // Real-time subscription
    const channel = supabase
      .channel('performance_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'clock_records'
      }, () => {
        fetchPerformanceData();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'performance_reviews'
      }, () => {
        fetchPerformanceData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchPerformanceData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Calculate attendance from clock records (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: clockRecords, error: clockError } = await supabase
        .from('clock_records')
        .select('clock_in, clock_out')
        .eq('user_id', user.id)
        .gte('clock_in', thirtyDaysAgo.toISOString());

      if (clockError) throw clockError;

      // Calculate unique days worked
      const daysWorked = new Set(
        clockRecords?.map(record => 
          new Date(record.clock_in).toISOString().split('T')[0]
        ) || []
      ).size;

      // Calculate total hours
      const totalHours = (clockRecords || []).reduce((total, record) => {
        if (record.clock_out) {
          const start = new Date(record.clock_in);
          const end = new Date(record.clock_out);
          return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        }
        return total;
      }, 0);

      // Get expected working days (exclude weekends)
      const expectedDays = 22; // Approximate working days in a month
      const attendanceRate = Math.round((daysWorked / expectedDays) * 100);

      setMetrics({
        attendanceRate,
        totalDays: daysWorked,
        totalHours: Math.round(totalHours),
      });

      // Fetch performance reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('performance_reviews')
        .select('*')
        .eq('user_id', user.id)
        .order('review_date', { ascending: false })
        .limit(5);

      if (reviewsError) throw reviewsError;

      setReviews(reviewsData || []);
    } catch (error) {
      console.error('Error fetching performance data:', error);
      toast({
        title: "Error",
        description: "Failed to load performance data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 w-full max-w-5xl animate-slide-up">
        <Button
          variant="ghost"
          onClick={async () => {
            const { data: { user } } = await supabase.auth.getUser();
            const { data: roles } = await supabase
              .from('user_roles')
              .select('role')
              .eq('user_id', user?.id);
            const isAdmin = roles?.some(r => r.role === 'admin');
            navigate(isAdmin ? "/admin" : "/dashboard");
          }}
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
            <Card className="border-border/50 rounded-2xl p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-glow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent mb-4">
                <Target className="w-6 h-6 text-white" />
              </div>
              <p className="text-sm text-muted-foreground mb-1">Attendance Rate</p>
              <p className="text-3xl font-bold text-foreground">{metrics.attendanceRate}%</p>
              <p className="text-xs text-muted-foreground mt-1">{metrics.totalDays} days worked</p>
            </Card>

            <Card className="border-border/50 rounded-2xl p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-glow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-secondary to-primary mb-4">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <p className="text-sm text-muted-foreground mb-1">Total Hours</p>
              <p className="text-3xl font-bold text-foreground">{metrics.totalHours}h</p>
              <p className="text-xs text-muted-foreground mt-1">Last 30 days</p>
            </Card>

            <Card className="border-border/50 rounded-2xl p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-glow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-secondary mb-4">
                <Award className="w-6 h-6 text-white" />
              </div>
              <p className="text-sm text-muted-foreground mb-1">Reviews</p>
              <p className="text-3xl font-bold text-foreground">{reviews.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Performance reviews</p>
            </Card>
          </div>

          <Card className="border-border/50 rounded-2xl p-6 bg-gradient-subtle">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Performance Reviews
            </h2>
            <div className="space-y-4">
              {loading ? (
                <p className="text-center text-muted-foreground">Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <p className="text-center text-muted-foreground">No performance reviews yet</p>
              ) : (
                reviews.map((review, index) => (
                  <div
                    key={review.id}
                    className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border/50"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center flex-shrink-0">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">Performance Review</h3>
                        {review.rating && (
                          <span className="text-sm font-medium text-primary">
                            {review.rating}/5
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{review.feedback || 'No feedback provided'}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(review.review_date).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Performance;
