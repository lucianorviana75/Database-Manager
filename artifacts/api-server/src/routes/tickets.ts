import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, ticketsTable, usersTable } from "@workspace/db";
import {
  CreateTicketBody,
  UpdateTicketStatusBody,
  UpdateTicketStatusParams,
  DeleteTicketParams,
  ListTicketsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/tickets", async (req, res): Promise<void> => {
  const query = ListTicketsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let dbQuery = db
    .select({
      id: ticketsTable.id,
      titulo: ticketsTable.titulo,
      descricao: ticketsTable.descricao,
      status: ticketsTable.status,
      userId: ticketsTable.userId,
      userName: usersTable.nome,
      createdAt: ticketsTable.createdAt,
      updatedAt: ticketsTable.updatedAt,
    })
    .from(ticketsTable)
    .leftJoin(usersTable, eq(ticketsTable.userId, usersTable.id))
    .$dynamic();

  if (query.data.status) {
    dbQuery = dbQuery.where(eq(ticketsTable.status, query.data.status));
  }

  const tickets = await dbQuery.orderBy(ticketsTable.createdAt);

  res.json(tickets.map(t => ({
    ...t,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  })));
});

router.post("/tickets", async (req, res): Promise<void> => {
  const parsed = CreateTicketBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ticket] = await db.insert(ticketsTable).values({
    titulo: parsed.data.titulo,
    descricao: parsed.data.descricao,
    userId: parsed.data.userId ?? null,
  }).returning();

  let userName: string | null = null;
  if (ticket.userId) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, ticket.userId));
    userName = user?.nome ?? null;
  }

  res.status(201).json({
    ...ticket,
    userName,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
  });
});

router.patch("/tickets/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateTicketStatusParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTicketStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ticket] = await db
    .update(ticketsTable)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(ticketsTable.id, params.data.id))
    .returning();

  if (!ticket) {
    res.status(404).json({ error: "Chamado não encontrado" });
    return;
  }

  let userName: string | null = null;
  if (ticket.userId) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, ticket.userId));
    userName = user?.nome ?? null;
  }

  res.json({
    ...ticket,
    userName,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
  });
});

router.delete("/tickets/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteTicketParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(ticketsTable)
    .where(eq(ticketsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Chamado não encontrado" });
    return;
  }

  res.sendStatus(204);
});

router.get("/stats", async (_req, res): Promise<void> => {
  const [statsResult] = await db
    .select({
      totalTickets: sql<number>`count(*)::int`,
      openTickets: sql<number>`count(*) filter (where ${ticketsTable.status} = 'Aberto')::int`,
      inProgressTickets: sql<number>`count(*) filter (where ${ticketsTable.status} = 'Em Andamento')::int`,
      closedTickets: sql<number>`count(*) filter (where ${ticketsTable.status} = 'Fechado')::int`,
    })
    .from(ticketsTable);

  const [usersResult] = await db
    .select({ totalUsers: sql<number>`count(*)::int` })
    .from(usersTable);

  res.json({
    totalTickets: statsResult?.totalTickets ?? 0,
    openTickets: statsResult?.openTickets ?? 0,
    inProgressTickets: statsResult?.inProgressTickets ?? 0,
    closedTickets: statsResult?.closedTickets ?? 0,
    totalUsers: usersResult?.totalUsers ?? 0,
  });
});

export default router;
