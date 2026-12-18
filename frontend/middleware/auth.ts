export default defineNuxtRouteMiddleware(async () => {
  const { isAuthenticated, ensureSession } = useAuth();
  if (isAuthenticated.value) return;
  const ok = await ensureSession();
  if (!ok) return navigateTo('/login');
});
