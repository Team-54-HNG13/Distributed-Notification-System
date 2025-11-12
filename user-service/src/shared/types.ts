
import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
  };
}


export interface ApiResponses<T> {
  success: boolean;
  data: T;
  message: string;
  meta?: {};
}

export interface JwtPayload {
  sub: string;    
  email: string;
}


// export interface JwtPayload {
//   sub: string;       
//   email: string;
// }
