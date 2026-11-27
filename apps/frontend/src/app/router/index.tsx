import { createBrowserRouter } from "react-router-dom";

import AppLayout from "../../layouts/AppLayout";

// Rotas dos módulos
import { dashboardRoutes } from "../../modules/dashboard/dashboard.routes";
import { attendanceRoutes } from "../../modules/attendance/attendance.routes";
import { contactsRoutes } from "../../modules/contacts/contacts.routes";
import { conversationsRoutes } from "../../modules/conversations/conversations.routes";
import { agentsRoutes } from "../../modules/agents/agents.routes";
import { automationsRoutes } from "../../modules/automations/automations.routes";
import { campaignsRoutes } from "../../modules/campaigns/campaigns.routes";
import { settingsRoutes } from "../../modules/settings/settings.routes";
import { integrationsRoutes } from "../../modules/integrations/integrations.routes";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      ...dashboardRoutes,
      ...attendanceRoutes,
      ...contactsRoutes,
      ...conversationsRoutes,
      ...agentsRoutes,
      ...automationsRoutes,
      ...campaignsRoutes,
      ...settingsRoutes,
      ...integrationsRoutes,
    ],
  },
]);
