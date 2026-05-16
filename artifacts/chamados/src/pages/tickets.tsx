import { useState } from "react";
import { useListTickets, useUpdateTicketStatus, useDeleteTicket, getListTicketsQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketStatus } from "@workspace/api-zod/src/generated/types";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Tickets() {
  const [filter, setFilter] = useState<TicketStatus | "Todos">("Todos");
  const queryClient = useQueryClient();

  const { data: tickets, isLoading } = useListTickets(
    filter === "Todos" ? {} : { status: filter }
  );

  const updateStatus = useUpdateTicketStatus();
  const deleteTicket = useDeleteTicket();

  const handleUpdateStatus = (id: number, status: TicketStatus) => {
    updateStatus.mutate({ id, data: { status } }, {
      onSuccess: () => {
        toast.success("Status atualizado com sucesso!");
        queryClient.invalidateQueries({ queryKey: getListTicketsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      },
      onError: () => toast.error("Erro ao atualizar status.")
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este chamado?")) {
      deleteTicket.mutate({ id }, {
        onSuccess: () => {
          toast.success("Chamado excluído.");
          queryClient.invalidateQueries({ queryKey: getListTicketsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        },
        onError: () => toast.error("Erro ao excluir.")
      });
    }
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Chamados</h2>
          <p className="text-muted-foreground mt-1">Gerencie e acompanhe todos os chamados.</p>
        </div>
        
        <Select value={filter} onValueChange={(val) => setFilter(val as TicketStatus | "Todos")}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todos">Todos os Status</SelectItem>
            <SelectItem value="Aberto">Aberto</SelectItem>
            <SelectItem value="Em Andamento">Em Andamento</SelectItem>
            <SelectItem value="Fechado">Fechado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)
        ) : !tickets || tickets.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <p>Nenhum chamado encontrado.</p>
            </CardContent>
          </Card>
        ) : (
          tickets.map(ticket => (
            <Card key={ticket.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <CardContent className="p-0">
                <div className="p-6 md:flex md:items-start md:justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">{ticket.titulo}</h3>
                      <Badge variant={
                        ticket.status === "Aberto" ? "destructive" :
                        ticket.status === "Em Andamento" ? "default" : "secondary"
                      }>
                        {ticket.status}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed">{ticket.descricao}</p>
                    <div className="text-xs text-muted-foreground pt-2">
                      {ticket.userName ? `Usuário: ${ticket.userName}` : "Usuário: Não informado"} • {new Date(ticket.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                  </div>

                  <div className="mt-4 md:mt-0 flex items-center gap-2 shrink-0">
                    <Select 
                      value={ticket.status} 
                      onValueChange={(val) => handleUpdateStatus(ticket.id, val as TicketStatus)}
                      disabled={updateStatus.isPending}
                    >
                      <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="Alterar status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Aberto">Aberto</SelectItem>
                        <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                        <SelectItem value="Fechado">Fechado</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDelete(ticket.id)}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      disabled={deleteTicket.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
