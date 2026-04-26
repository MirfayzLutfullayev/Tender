import {
  Home, User, Building2, FileText, Brain, Inbox, ShieldCheck, Bell,
} from "lucide-react";

import { ROLES } from "../utils/api";

export const PAGES = {
  dashboard: { key: "/",          label: "Bosh sahifa",      icon: Home },
  profile:   { key: "/profil",     label: "Shaxsiy profil",  icon: User },
  vendors:   { key: "/sotuvchilar",label: "Sotuvchilar",     icon: Building2 },
  contracts: { key: "/shartnomalar", label: "Shartnomalar",  icon: FileText },
  ai:        { key: "/ai",         label: "AI tahlil",        icon: Brain },
  incoming:  { key: "/sorovlar",   label: "Kiruvchi so'rovlar", icon: Inbox },
  monitor:   { key: "/nazorat",    label: "Nazorat",          icon: ShieldCheck },
  alerts:    { key: "/ogohlantirishlar", label: "Ogohlantirishlar", icon: Bell },
};

export const MENU_BY_ROLE = {
  [ROLES.ADMIN]:     ["dashboard", "vendors", "contracts", "ai", "monitor"],
  [ROLES.BUYER]:     ["dashboard", "profile", "vendors", "contracts", "ai"],
  [ROLES.SELLER]:    ["dashboard", "profile", "incoming", "contracts"],
  [ROLES.INSPECTOR]: ["dashboard", "vendors", "contracts", "alerts"],
};

export const HOME_BY_ROLE = {
  [ROLES.ADMIN]:     "/",
  [ROLES.BUYER]:     "/",
  [ROLES.SELLER]:    "/sorovlar",
  [ROLES.INSPECTOR]: "/",
};
