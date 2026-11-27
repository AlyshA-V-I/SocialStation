import type { RouteObject } from 'react-router-dom';

import ModulePlaceholder from '../../shared/components/ModulePlaceholder';

export const contactsRoutes: RouteObject[] = [
  {
    path: 'contacts',
    element: (
      <ModulePlaceholder
        title="Contatos"
        description="Gerenciamento de contatos"
      />
    ),
  },
];
