import { useAuth } from '~/composables/useAuth';
import { navigateTo } from 'nuxt/app';

export default defineNuxtRouteMiddleware(async (to) => {
  const { user } = useAuth();
  
  // Wait for auth state to be ready if needed
  if (import.meta.client && !user.value) {
    // On client side, wait a bit for auth to hydrate
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  const isAgent = user.value?.role === 'agent';
  
  if (!isAgent) return; // Not an agent, allow access
  
  // List of allowed routes for agents
  const allowedRoutes = ['/entree', '/vehicules'];
  
  // Check if the target route is allowed
  const isAllowed = allowedRoutes.some(route => to.path.startsWith(route));
  
  if (!isAllowed) {
    // Redirect to 403 page or show error
    return navigateTo('/403');
  }
});