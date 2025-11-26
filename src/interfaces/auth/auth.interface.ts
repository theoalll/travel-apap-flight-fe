export interface LoginRequestDto {
  email: string;
  password: string;
}
export interface RegisterRequestDto {
  email: string;
  password: string;
  username: string;
  name: string;
  gender: string;
  role: string;
}

export interface EndUser {
  id: string;
  username: string;
  email: string;
  role: string;
}
