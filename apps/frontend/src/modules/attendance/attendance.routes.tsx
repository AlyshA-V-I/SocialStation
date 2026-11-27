import type { RouteObject } from 'react-router-dom';

import ModulePlaceholder from '../../shared/components/ModulePlaceholder';

export const attendanceRoutes: RouteObject[] = [
  {
    path: 'attendance',
    element: (
      <ModulePlaceholder
        title="Atendimento"
        description="Central de atendimento"
      />
    ),
  },
];