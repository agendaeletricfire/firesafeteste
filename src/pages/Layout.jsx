
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "./utils";
import { base44 } from "@/api/base44Client";
import {
  Flame,
  LayoutDashboard,
  Users,
  Building2,
  Wrench,
  Calendar,
  FileText,
  UserCog,
  ClipboardCheck,
  LogOut,
  Menu,
  Shield,
  Key,
  Settings,
  Bot
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import WhatsAppWidget from "./components/shared/WhatsAppWidget";

// Helper functions
function isAdmin(user) {
  return user?.role === 'admin';
}

function getAllowedModules(user, userRole) {
  if (isAdmin(user)) {
    return 'all';
  }

  if (!userRole || !userRole.permissions) {
    return [];
  }

  const allowed = [];
  Object.entries(userRole.permissions).forEach(([module, perms]) => {
    if (Object.values(perms).some(p => p === true)) {
      allowed.push(module);
    }
  });

  return allowed;
}

const allNavigation = [
  { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard, module: 'dashboard' },
  { title: "Clientes", url: createPageUrl("Clients"), icon: Users, module: 'clients' },
  { title: "Instalações", url: createPageUrl("Installations"), icon: Building2, module: 'installations' },
  { title: "Equipamentos", url: createPageUrl("Equipment"), icon: Wrench, module: 'equipment' },
  { title: "Manutenções", url: createPageUrl("Maintenance"), icon: Calendar, module: 'maintenance' },
  { title: "Relatórios", url: createPageUrl("Reports"), icon: FileText, module: 'reports' },
  { title: "Técnicos", url: createPageUrl("Technicians"), icon: UserCog, module: 'technicians' },
  { title: "Checklist Templates", url: createPageUrl("ChecklistTemplates"), icon: ClipboardCheck, module: 'checklists' },
  { title: "Assistente IA", url: createPageUrl("AIAssistant"), icon: Bot, module: 'dashboard', adminOnly: true },
  { title: "Usuários", url: createPageUrl("Users"), icon: Shield, module: 'users', adminOnly: true },
  { title: "Funções", url: createPageUrl("Roles"), icon: Shield, module: 'users', adminOnly: true },
  { title: "Licenciamento", url: createPageUrl("Licensing"), icon: Key, module: 'licensing', adminOnly: true },
  { title: "Configurações Email", url: createPageUrl("EmailSettings"), icon: Settings, module: 'settings', adminOnly: true },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, []);

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.Role.list(),
    enabled: !!user && user.role !== 'admin',
  });

  const userRole = roles.find(r => r.id === user?.custom_role_id);

  const handleLogout = () => {
    base44.auth.logout();
  };

  const getFilteredNavigation = () => {
    if (!user) return [];

    if (isAdmin(user)) {
      return allNavigation;
    }

    const allowedModules = getAllowedModules(user, userRole);

    return allNavigation.filter(item => {
      if (item.adminOnly) return false;
      return allowedModules.includes(item.module);
    });
  };

  const navigation = getFilteredNavigation();

  return (
    <>
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-gradient-to-br from-slate-50 to-slate-100">
          <Sidebar className="border-r border-slate-200 bg-white">
            <SidebarHeader className="border-b border-slate-200 p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Flame className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-lg">FireSafe Pro</h2>
                  <p className="text-xs text-slate-500">Sistema de Manutenção</p>
                </div>
              </div>
            </SidebarHeader>
            
            <SidebarContent className="p-3">
              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2">
                  <Shield className="w-3 h-3 inline mr-2" />
                  {user?.role === 'admin' ? 'Administração' : 'Menu'}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {navigation.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                          asChild 
                          className={`hover:bg-red-50 hover:text-red-700 transition-all duration-200 rounded-lg mb-1 ${
                            location.pathname === item.url ? 'bg-red-50 text-red-700 shadow-sm' : ''
                          }`}
                        >
                          <Link to={item.url} className="flex items-center gap-3 px-3 py-2.5">
                            <item.icon className="w-4 h-4" />
                            <span className="font-medium">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200 p-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-2">
                  <div className="w-9 h-9 bg-gradient-to-br from-slate-200 to-slate-300 rounded-full flex items-center justify-center">
                    <span className="text-slate-700 font-semibold text-sm">
                      {user?.full_name?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 text-sm truncate">
                      {user?.full_name || 'Utilizador'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    {user?.role === 'admin' ? (
                      <Badge className="bg-blue-100 text-blue-800 text-xs mt-1">Admin</Badge>
                    ) : userRole ? (
                      <Badge className="bg-indigo-100 text-indigo-800 text-xs mt-1">{userRole.name}</Badge>
                    ) : (
                      <Badge className="bg-slate-100 text-slate-800 text-xs mt-1">User</Badge>
                    )}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sair</span>
                </button>
              </div>
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 flex flex-col overflow-hidden">
            <header className="bg-white border-b border-slate-200 px-6 py-4 lg:hidden shadow-sm">
              <div className="flex items-center justify-between">
                <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors">
                  <Menu className="w-5 h-5" />
                </SidebarTrigger>
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-600" />
                  <h1 className="text-lg font-bold text-slate-900">FireSafe Pro</h1>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-auto">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>

      {/* WhatsApp Widget - Aparece SEMPRE, mesmo sem login */}
      <WhatsAppWidget />
    </>
  );
}
