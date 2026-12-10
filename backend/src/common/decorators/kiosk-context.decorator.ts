import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface KioskContextData {
  tokenId: string;
  schoolId: string;
  classId: string;
}

export const KioskContext = createParamDecorator(
  (data: keyof KioskContextData | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const kiosk = request.kiosk as KioskContextData | undefined;
    return data ? kiosk?.[data] : kiosk;
  },
);
