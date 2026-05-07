function openE1Form(formName, version, query) {
  const params = new URLSearchParams(query || {});
  const target = `${formName}${version ? `|${version}` : ''}`;

  if (window.parent && typeof window.parent.launchForm === 'function') {
    window.parent.launchForm(target, params.toString());
    return;
  }

  console.warn('No se ha encontrado bridge de EnterpriseOne para abrir formularios.', target, params.toString());
}
