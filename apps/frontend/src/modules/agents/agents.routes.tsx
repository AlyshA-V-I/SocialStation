import type { RouteObject } from 'react-router-dom';

import ModulePlaceholder from '../../shared/components/ModulePlaceholder';

export const agentsRoutes: RouteObject[] = [
  {
    path: 'agents',
    element: (
      <ModulePlaceholder
        title="Agentes IA"
        description="Gerenciamento dos agentes inteligentes"
      />
    ),
  },
];
