import type { RouteObject } from 'react-router-dom';

import ModulePlaceholder from '../../shared/components/ModulePlaceholder';

export const campaignsRoutes: RouteObject[] = [
  {
    path: 'campaigns',
    element: (
      <ModulePlaceholder
        title="Campanhas"
        description="Gerenciamento de campanhas"
      />
    ),
  },
];
