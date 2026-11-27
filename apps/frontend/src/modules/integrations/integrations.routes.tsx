import type { RouteObject } from 'react-router-dom';

import ModulePlaceholder from '../../shared/components/ModulePlaceholder';

export const integrationsRoutes: RouteObject[] = [
  {
    path: 'integrations',
    element: (
      <ModulePlaceholder
        title="Integrações"
        description="Conexões com serviços externos"
      />
    ),
  },
];
