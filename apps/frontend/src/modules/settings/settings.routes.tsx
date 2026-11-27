import type { RouteObject } from 'react-router-dom';

import ModulePlaceholder from '../../shared/components/ModulePlaceholder';

export const settingsRoutes: RouteObject[] = [
  {
    path: 'settings',
    element: (
      <ModulePlaceholder
        title="Configurações"
        description="Configurações da plataforma"
      />
    ),
  },
];
