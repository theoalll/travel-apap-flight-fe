import { defineStore } from "pinia";
import type { LoginRequestDto, EndUser } from '@/interfaces/auth/auth.interface'
import {
  clearAuthSession,
  setAccessToken,
  setCurrentEndUser,
} from '@/lib/auth'
import { toast } from "vue-sonner";
import { authService } from '@/services/auth/auth.service'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentEndUser: null as EndUser | null,
    accessToken: null as string | null,
    loading: false,
    error: null as string | null,
  }),

  actions: {

    async login(loginRequestDto: LoginRequestDto, silent = false) {
      try {
        this.loading = true;
        this.error = null;

        const res = await authService.login(loginRequestDto);
        if (res.success) {

          // update the auth state
          this.currentEndUser = res.data!.endUser;
          this.accessToken = res.data!.accessToken;

          // store the auth state in the local storage to ensure persistence until cleared / expiration
          setCurrentEndUser(this.currentEndUser!);
          setAccessToken(this.accessToken!);

          if (!silent) toast.success(res.message);

        } else {
          this.error = res.message;
          if (!silent) toast.error(res.message);
        }

      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unknown error';
        if (!silent) toast.error(this.error);

      } finally {
        this.loading = false;
      }
    },

  /**
   * Logout from the system.
   *
   * @param {boolean} [silent=false] - Whether to display toast messages or not.
   */
    async logout(silent = false) {
      try {
        this.loading = true;
        this.error = null;

        this.currentEndUser = null;
        this.accessToken = null;
        clearAuthSession();

        if (!silent) toast.success('Logout successful');

      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unknown error';
        if (!silent) toast.error(this.error);

      } finally {
        this.loading = false;
      }
    },
  },
});
