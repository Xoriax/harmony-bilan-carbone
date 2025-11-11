import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  association?: {
    associationId: string;
    email: string;
    isAdmin: boolean;
  };
}