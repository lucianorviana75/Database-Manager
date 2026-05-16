import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Ticket, Users, PlusCircle, ServerCrash } from "lucide-react";
import { useHealthCheck } from "@workspace/api-client-react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: health } = useHealthCheck();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/tickets", label: "Chamados", icon: Ticket },
    { href: "/usuarios", label: "Usuários", icon: Users },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-card flex flex-col hidden md:flex">
        <div className="p-6">
          <h1 className="text-xl font-bold text-primary tracking-tight">Sistema de Chamados</h1>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer ${
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t">
          <Link href="/chamados/novo">
            <div className="flex items-center justify-center gap-2 w-full bg-primary text-primary-foreground py-2 rounded-md font-medium cursor-pointer hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md">
              <PlusCircle className="h-4 w-4" />
              Novo Chamado
            </div>
          </Link>
        </div>

        <div className="p-4 border-t text-xs text-muted-foreground flex items-center justify-between">
          <span>Status do Sistema</span>
          <div className="flex items-center gap-1.5">
            {health?.status === "ok" ? (
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            ) : (
              <ServerCrash className="h-3 w-3 text-destructive" />
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden p-4 border-b bg-card flex items-center justify-between">
          <h1 className="text-lg font-bold text-primary">Sistema de Chamados</h1>
          <Link href="/chamados/novo">
            <div className="text-primary cursor-pointer">
              <PlusCircle className="h-6 w-6" />
            </div>
          </Link>
        </div>
        <div className="flex-1 p-6 md:p-8 overflow-auto">
          <div className="max-w-6xl mx-auto space-y-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
