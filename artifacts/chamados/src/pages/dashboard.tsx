import { useGetStats, useListTickets } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Ticket, Clock, CheckCircle, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetStats();
  const { data: tickets, isLoading: ticketsLoading } = useListTickets();

  const recentTickets = tickets?.slice(0, 5) || [];

  return (
    <>
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground mt-1">Visão geral do sistema de chamados.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total de Chamados" 
          value={stats?.totalTickets} 
          icon={<Ticket className="h-4 w-4 text-primary" />} 
          loading={statsLoading} 
        />
        <StatCard 
          title="Em Aberto" 
          value={stats?.openTickets} 
          icon={<Ticket className="h-4 w-4 text-destructive" />} 
          loading={statsLoading} 
        />
        <StatCard 
          title="Em Andamento" 
          value={stats?.inProgressTickets} 
          icon={<Clock className="h-4 w-4 text-blue-500" />} 
          loading={statsLoading} 
        />
        <StatCard 
          title="Concluídos" 
          value={stats?.closedTickets} 
          icon={<CheckCircle className="h-4 w-4 text-green-500" />} 
          loading={statsLoading} 
        />
        <StatCard 
          title="Total de Usuários" 
          value={stats?.totalUsers} 
          icon={<Users className="h-4 w-4 text-muted-foreground" />} 
          loading={statsLoading} 
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chamados Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          {ticketsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : recentTickets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum chamado encontrado.
            </div>
          ) : (
            <div className="space-y-4">
              {recentTickets.map(ticket => (
                <div key={ticket.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="space-y-1">
                    <p className="font-medium">{ticket.titulo}</p>
                    <p className="text-sm text-muted-foreground">
                      {ticket.userName ? `Solicitado por ${ticket.userName}` : "Sem usuário atribuído"}
                    </p>
                  </div>
                  <Badge variant={
                    ticket.status === "Aberto" ? "destructive" :
                    ticket.status === "Em Andamento" ? "default" : "secondary"
                  }>
                    {ticket.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function StatCard({ title, value, icon, loading }: { title: string, value?: number, icon: React.ReactNode, loading: boolean }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div className="text-2xl font-bold">{value || 0}</div>
        )}
      </CardContent>
    </Card>
  );
}
