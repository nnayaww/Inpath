import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useUserRole = () => {
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setRole(null);
          setLoading(false);
          return;
        }

        const { data: rolesData, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id);

        if (error) throw error;

        const roleValue =
          (rolesData || []).some((r: any) => r.role === 'admin') ? 'admin' :
          (rolesData || []).some((r: any) => r.role === 'manager') ? 'manager' :
          ((rolesData as any[])?.[0]?.role || 'employee');

        setRole(roleValue);
      } catch (error) {
        console.error('Error fetching user role:', error);
        setRole('employee');
      } finally {
        setLoading(false);
      }
    };

    fetchUserRole();
  }, []);

  return { role, loading };
};