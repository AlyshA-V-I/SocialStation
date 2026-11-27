import type { RouteObject } from 'react-router-dom';

import ModulePlaceholder from '../../shared/components/ModulePlaceholder';

export const automationsRoutes: RouteObject[] = [
  {
    path: 'automations',
    element: (
      <ModulePlaceholder
        title="Automações"
        description="Fluxos e processos automatizados"
      />
    ),
  },
];
