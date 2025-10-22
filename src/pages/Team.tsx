import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Users, Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useUserRole } from "@/hooks/useUserRole";

const Team = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { role } = useUserRole();
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamMembers();

    // Real-time subscription
    const channel = supabase
      .channel('profiles_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'profiles'
      }, () => {
        fetchTeamMembers();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTeamMembers = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('user_id, first_name, last_name, phone, is_active')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get roles for each user
      const { data: roles } = await supabase
        .from('user_roles')
        .select('user_id, role');

      // Check who is currently clocked in
      const { data: activeRecords } = await supabase
        .from('clock_records')
        .select('user_id')
        .is('clock_out', null);

      const roleMap = new Map(roles?.map(r => [r.user_id, r.role]) || []);
      const activeUserIds = new Set(activeRecords?.map(r => r.user_id) || []);

      const membersWithStatus = profiles?.map(member => ({
        ...member,
        name: `${member.first_name || ''} ${member.last_name || ''}`.trim() || 'Unknown',
        role: roleMap.get(member.user_id) || 'employee',
        status: activeUserIds.has(member.user_id) ? 'online' : 'offline'
      })) || [];

      setTeamMembers(membersWithStatus);
    } catch (error) {
      console.error('Error fetching team members:', error);
      toast({
        title: "Error",
        description: "Failed to load team members",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (userId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: 'Error', description: 'You must be logged in.', variant: 'destructive' });
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({ is_active: false })
        .eq('user_id', userId);

      if (error) {
        console.error('Update error details:', error);
        throw error;
      }

      toast({ 
        title: 'Success', 
        description: 'Employee has been deactivated successfully.' 
      });
      
      fetchTeamMembers();
    } catch (error: any) {
      console.error('Error deactivating employee:', error);
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to deactivate employee. Please check your permissions.', 
        variant: 'destructive' 
      });
    }
  };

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
          onClick={() => navigate(role === 'admin' || role === 'manager' ? "/admin" : "/dashboard")}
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
            {loading ? (
              <p className="text-center text-muted-foreground col-span-2">Loading team members...</p>
            ) : teamMembers.length === 0 ? (
              <p className="text-center text-muted-foreground col-span-2">No team members found</p>
            ) : (
              teamMembers.map((member, index) => (
                <Card
                  key={member.user_id}
                  className="border-border/50 rounded-2xl p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-glow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center text-white text-lg font-bold">
                        {member.name.split(" ").map((n: string) => n[0]).join("")}
                      </div>
                      <div
                        className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-card ${getStatusColor(
                          member.status
                        )}`}
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-foreground">{member.name}</h3>
                      <p className="text-sm text-muted-foreground mb-1 capitalize">{member.role}</p>
                      {member.phone && (
                        <p className="text-xs text-muted-foreground">{member.phone}</p>
                      )}
                    </div>
                    {(role === 'admin' || role === 'manager') && (
                      <Button variant="destructive" size="sm" onClick={() => handleDeactivate(member.user_id)}>
                        Remove
                      </Button>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Team;
