import authApi from "@/api/auth.api.ts";
import type { LoginRequestDto, EndUser, RegisterRequestDto } from '@/interfaces/auth/auth.interface'
import ServiceResponseInterface from '@/interfaces/service.response.interface.ts'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

class AuthService {
  private static _instance: AuthService;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService._instance) {
      AuthService._instance = new AuthService();
    }
    return AuthService._instance;
  }

  async login(loginRequestDto: LoginRequestDto): Promise<ServiceResponseInterface<{accessToken: string, endUser: EndUser}>> {
    const res = await authApi.post<CommonResponseInterface<{accessToken: string} & EndUser>>('/login', loginRequestDto);

    if (res.status !== 200) {
      return ServiceResponseInterface.failure(res.data.message);
    }

    // destructuring
    const { accessToken, ...endUser } = res.data.data;

    return ServiceResponseInterface.success(res.data.message, {
      accessToken: accessToken,
      endUser: endUser,
    })
  }

    async register(registerRequestDto: RegisterRequestDto): Promise<ServiceResponseInterface<unknown>> {
    const res = await authApi.post<CommonResponseInterface<unknown>>('/register', registerRequestDto);

    console.log(registerRequestDto);

    if (res.status !== 201 && res.status !== 200) {
      return ServiceResponseInterface.failure(res.data.message);
    }
    return ServiceResponseInterface.success(res.data.message, null)
  }
}

// export singleton
export const authService = AuthService.getInstance();
