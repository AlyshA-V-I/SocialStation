import type { RouteObject } from 'react-router-dom';

import ModulePlaceholder from '../../shared/components/ModulePlaceholder';

export const conversationsRoutes: RouteObject[] = [
  {
    path: 'conversations',
    element: (
      <ModulePlaceholder
        title="Conversas"
        description="Gerenciamento de conversas"
      />
    ),
  },
];
