export function resolveConfiguration(configuration) {
  const features = new Set(configuration.selectedFeatures || []);
  const authEnabled =
    configuration.technologies?.auth === 'jwt' ||
    features.has('authentication') ||
    features.has('registration_login');

  const resolved = {
    projectName: configuration.projectName,
    description: configuration.description || `${configuration.projectName} MERN Application`,
    identifier: configuration.identifier,
    category: configuration.category || 'saas',
    pattern: configuration.structure?.architecturePattern || 'mvc',
    clientDir: configuration.structure?.clientFolder || 'client',
    serverDir: configuration.structure?.serverFolder || 'server',
    authEnabled,
    rbac: authEnabled && features.has('rbac'),
    crud: features.has('crud'),
    adminDashboard: authEnabled && features.has('admin_dashboard'),
    userDashboard: features.has('user_dashboard') || true,
    fileUploads: features.has('file_uploads'),
    searchFiltering: features.has('search_filtering'),
    pagination: features.has('pagination'),
    formValidation: features.has('form_validation'),
    errorHandling: features.has('error_handling') || true,
    logging: features.has('logging'),
    envConfig: features.has('env_config') || true,
  };

  return resolved;
}

export function validateDependencies(configuration) {
  const warnings = [];
  const features = new Set(configuration.selectedFeatures || []);

  if (features.has('rbac') && configuration.technologies?.auth === 'none' && !features.has('authentication')) {
    warnings.push('Role-based access control requires JWT Authentication; authentication will be enabled automatically.');
  }
  if (features.has('admin_dashboard') && configuration.technologies?.auth === 'none' && !features.has('authentication')) {
    warnings.push('Admin Dashboard requires Authentication; authentication will be enabled automatically.');
  }

  return {
    valid: true,
    warnings,
    resolved: resolveConfiguration(configuration),
  };
}
