



import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import  { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../shared/types';


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your_jwt_secret', 
    });
  }
  async validate(payload: JwtPayload) {
    // This object will be attached to req.user
    return { userId: payload.sub, email: payload.email };
  }
}
