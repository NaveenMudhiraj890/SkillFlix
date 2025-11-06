import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, Download } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export function Certificates() {
  const { user } = useAuth();

  const { data: certificates = [], isLoading } = useQuery({
    queryKey: ['certificates', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('certificates')
        .select(`
          *,
          skills (
            title,
            category
          )
        `)
        .eq('user_id', user.id)
        .order('issued_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  if (!user) return null;

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gradient">My Certificates</h1>
        <p className="text-muted-foreground mt-2">
          Showcase your achievements
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/3] bg-secondary rounded-lg" />
            </div>
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Award className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No certificates yet</p>
            <p className="text-sm text-muted-foreground mt-2">
              Complete skill tracks to earn certificates
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map((cert: any) => (
            <Card key={cert.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-[4/3] bg-gradient-to-br from-primary/20 via-card to-card border-b border-primary/20 p-8 flex flex-col justify-between">
                <div>
                  <Award className="h-12 w-12 text-primary mb-4" />
                  <h3 className="text-2xl font-bold mb-2">Certificate of Completion</h3>
                  <p className="text-muted-foreground">This certifies that</p>
                  <p className="text-xl font-semibold mt-2">{user.username || user.email}</p>
                  <p className="text-muted-foreground mt-4">has successfully completed</p>
                  <p className="text-lg font-semibold text-primary mt-2">{cert.skills?.title}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Issued:</span>
                    <span className="font-medium">{formatDate(cert.issued_at)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Certificate ID:</span>
                    <span className="font-mono text-xs">{cert.certificate_code}</span>
                  </div>
                </div>
              </div>

              <CardContent className="p-4">
                <Button variant="outline" className="w-full" disabled>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF (Coming Soon)
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
