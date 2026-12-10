import { SetMetadata } from '@nestjs/common';

export const MODULE_CODE_KEY = 'required_module_code';
export const RequireModule = (moduleCode: string) => SetMetadata(MODULE_CODE_KEY, moduleCode);
