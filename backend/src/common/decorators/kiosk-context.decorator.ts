import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface KioskContextData {
  codeId: string;
  code: string;
  ownerUserId: string;
  ownerName: string;
  ownerRole: string;
  schoolId: string;
  schoolName: string;
  classIds: string[] | null;
}

export const KioskContext = createParamDecorator(
  (data: keyof KioskContextData | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const kiosk = request.kiosk as KioskContextData | undefined;
    return data ? kiosk?.[data] : kiosk;
  },
);
