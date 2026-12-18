import { useAuth } from '~/composables/useAuth';
import { navigateTo } from 'nuxt/app';

export default defineNuxtRouteMiddleware(async (to) => {
  const { isAuthenticated, ensureSession, user } = useAuth();

  // Liste des routes publiques (accessibles sans authentification)
  const publicRoutes = ['/login', '/forgot-password', '/register', '/reset-password'];

  if (to.path === '/login') {
    if (!isAuthenticated.value) {
      const hasSession = await ensureSession();
      if (hasSession && user.value) {
        if (user.value.mustChangePassword) return navigateTo('/change-password');
        return navigateTo('/dashboard');
      }
    }
    if (isAuthenticated.value) {
      if (user.value?.mustChangePassword) return navigateTo('/change-password');
      return navigateTo('/dashboard');
    }
    return;
  }

  // Si la route est publique, autoriser
  if (publicRoutes.includes(to.path)) {
    return;
  }

  // Vérifier si l'utilisateur est authentifié
  if (!isAuthenticated.value) {
    // Tentative de rafraîchir la session
    const hasSession = await ensureSession();

    if (!hasSession) {
      // Rediriger vers la page de login en conservant l'URL de retour
      return navigateTo({
        path: '/login',
        query: {
          redirect: to.path !== '/' ? to.path : undefined
        }
      });
    }
  }

  // Force le changement de mot de passe à chaque connexion/route
  if (to.path === '/change-password') {
    return;
  }

  if (user.value?.mustChangePassword) {
    return navigateTo('/change-password');
  }
});
