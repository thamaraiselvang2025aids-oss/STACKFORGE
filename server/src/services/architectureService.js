export function generateArchitecture(configuration) {
  const features = new Set(configuration?.selectedFeatures || []);
  const authEnabled =
    configuration?.technologies?.auth === 'jwt' ||
    features.has('authentication') ||
    features.has('registration_login');

  const nodes = [];
  const edges = [];

  // Frontend Layer
  nodes.push({
    id: 'react-ui',
    type: 'custom',
    position: { x: 60, y: 180 },
    data: {
      label: 'React + Vite UI',
      category: 'frontend',
      subtitle: 'Tailwind CSS · React Router · Zustand',
      details: features.has('admin_dashboard')
        ? 'Includes User & Admin Dashboards'
        : 'Client SPA with modular pages',
    },
  });

  nodes.push({
    id: 'api-service',
    type: 'custom',
    position: { x: 320, y: 180 },
    data: {
      label: 'API Service',
      category: 'frontend',
      subtitle: 'Axios Client + Interceptors',
      details: authEnabled ? 'Attaches JWT Bearer token' : 'REST HTTP client',
    },
  });

  edges.push({
    id: 'e-ui-api',
    source: 'react-ui',
    target: 'api-service',
    animated: true,
    label: 'State / Actions',
  });

  // Security / Middleware Layer
  if (authEnabled) {
    nodes.push({
      id: 'auth-middleware',
      type: 'custom',
      position: { x: 580, y: 60 },
      data: {
        label: 'JWT Auth Middleware',
        category: 'middleware',
        subtitle: features.has('rbac') ? 'Token Verify + RBAC Guard' : 'Bearer Token Verify',
        details: 'Protects private API routes',
      },
    });

    edges.push({
      id: 'e-api-auth',
      source: 'api-service',
      target: 'auth-middleware',
      animated: true,
      label: 'HTTPS + JWT',
    });
  }

  // Express Routes
  nodes.push({
    id: 'express-routes',
    type: 'custom',
    position: { x: 580, y: 240 },
    data: {
      label: 'Express REST Routes',
      category: 'backend',
      subtitle: `${configuration?.structure?.architecturePattern === 'feature-based' ? 'Feature Modules' : 'MVC'} Routing`,
      details: [
        authEnabled ? '/api/auth' : null,
        features.has('crud') ? '/api/items' : '/api/health',
        features.has('file_uploads') ? '/api/uploads' : null,
      ]
        .filter(Boolean)
        .join(' · '),
    },
  });

  if (authEnabled) {
    edges.push({
      id: 'e-auth-routes',
      source: 'auth-middleware',
      target: 'express-routes',
      animated: true,
      label: 'Authorized',
    });
  } else {
    edges.push({
      id: 'e-api-routes',
      source: 'api-service',
      target: 'express-routes',
      animated: true,
      label: 'REST JSON',
    });
  }

  // Controllers
  nodes.push({
    id: 'controllers',
    type: 'custom',
    position: { x: 850, y: 240 },
    data: {
      label: 'Controllers & Services',
      category: 'backend',
      subtitle: features.has('form_validation') ? 'Zod Validation + Business Logic' : 'Request Handlers',
      details: [
        features.has('search_filtering') ? 'Search/Filter' : null,
        features.has('pagination') ? 'Pagination' : null,
        features.has('error_handling') ? 'Central Error Handler' : null,
      ]
        .filter(Boolean)
        .join(' · ') || 'Core API handlers',
    },
  });

  edges.push({
    id: 'e-routes-controllers',
    source: 'express-routes',
    target: 'controllers',
    animated: true,
    label: 'Dispatch',
  });

  // Mongoose Models
  nodes.push({
    id: 'mongoose-models',
    type: 'custom',
    position: { x: 1120, y: 240 },
    data: {
      label: 'Mongoose Models',
      category: 'database',
      subtitle: 'Schema & Hooks',
      details: [authEnabled ? 'User' : null, features.has('crud') ? 'Item' : null]
        .filter(Boolean)
        .join(', ') || 'Core Schemas',
    },
  });

  edges.push({
    id: 'e-controllers-models',
    source: 'controllers',
    target: 'mongoose-models',
    animated: true,
    label: 'ODM Query',
  });

  // MongoDB
  nodes.push({
    id: 'mongodb',
    type: 'custom',
    position: { x: 1380, y: 240 },
    data: {
      label: 'MongoDB',
      category: 'database',
      subtitle: 'Document Store',
      details: 'Persistent application data',
    },
  });

  edges.push({
    id: 'e-models-mongo',
    source: 'mongoose-models',
    target: 'mongodb',
    animated: true,
    label: 'Wire Protocol',
  });

  // Optional Integrations
  if (features.has('file_uploads')) {
    nodes.push({
      id: 'file-storage',
      type: 'custom',
      position: { x: 850, y: 410 },
      data: {
        label: 'Upload Storage',
        category: 'integration',
        subtitle: 'Multer / Local Disk',
        details: 'Multipart file handling',
      },
    });
    edges.push({
      id: 'e-controllers-uploads',
      source: 'controllers',
      target: 'file-storage',
      animated: false,
      label: 'Stream',
    });
  }

  if (features.has('logging')) {
    nodes.push({
      id: 'logger',
      type: 'custom',
      position: { x: 580, y: 410 },
      data: {
        label: 'Request Logger',
        category: 'integration',
        subtitle: 'HTTP & Error Logs',
        details: 'Structured request tracing',
      },
    });
    edges.push({
      id: 'e-routes-logger',
      source: 'express-routes',
      target: 'logger',
      animated: false,
      label: 'Audit',
    });
  }

  return { nodes, edges };
}
