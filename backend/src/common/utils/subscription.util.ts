import { SubscriptionPlan } from '@prisma/client';

export const SUBSCRIPTION_GRACE_DAYS = 5;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type SubscriptionStatusType = 'UNLIMITED' | 'ACTIVE' | 'GRACE_PERIOD' | 'EXPIRED';

export interface SchoolSubscriptionInfo {
  plan: SubscriptionPlan;
  status: SubscriptionStatusType;
  startsAt: string | null;
  expiresAt: string | null;
  graceEndsAt: string | null;
  daysRemaining: number | null;
  graceDaysRemaining: number | null;
  isAccessAllowed: boolean;
  isGameCenterAllowed: boolean;
  isGracePeriod: boolean;
}

export function computeSubscriptionExpiry(plan: SubscriptionPlan, now = new Date()): Date | null {
  const result = new Date(now);
  switch (plan) {
    case SubscriptionPlan.TRIAL_7_DAYS:
      result.setDate(result.getDate() + 7);
      return result;
    case SubscriptionPlan.MONTH_1:
      result.setMonth(result.getMonth() + 1);
      return result;
    case SubscriptionPlan.MONTH_3:
      result.setMonth(result.getMonth() + 3);
      return result;
    case SubscriptionPlan.MONTH_6:
      result.setMonth(result.getMonth() + 6);
      return result;
    case SubscriptionPlan.YEAR_1:
      result.setFullYear(result.getFullYear() + 1);
      return result;
    case SubscriptionPlan.UNLIMITED:
    default:
      return null;
  }
}

export function evaluateSchoolSubscription(school: {
  subscriptionPlan: SubscriptionPlan;
  subscriptionStartsAt?: Date | null;
  subscriptionExpiresAt?: Date | null;
}): SchoolSubscriptionInfo {
  const startsAt = school.subscriptionStartsAt ? school.subscriptionStartsAt.toISOString() : null;

  if (school.subscriptionPlan === SubscriptionPlan.UNLIMITED || !school.subscriptionExpiresAt) {
    return {
      plan: school.subscriptionPlan,
      status: 'UNLIMITED',
      startsAt,
      expiresAt: null,
      graceEndsAt: null,
      daysRemaining: null,
      graceDaysRemaining: null,
      isAccessAllowed: true,
      isGameCenterAllowed: true,
      isGracePeriod: false,
    };
  }

  const nowMs = Date.now();
  const expiresAtDate = school.subscriptionExpiresAt;
  const expiresAtMs = expiresAtDate.getTime();
  const graceEndsDate = new Date(expiresAtMs + SUBSCRIPTION_GRACE_DAYS * MS_PER_DAY);
  const graceEndsMs = graceEndsDate.getTime();

  if (nowMs <= expiresAtMs) {
    return {
      plan: school.subscriptionPlan,
      status: 'ACTIVE',
      startsAt,
      expiresAt: expiresAtDate.toISOString(),
      graceEndsAt: graceEndsDate.toISOString(),
      daysRemaining: Math.max(0, Math.ceil((expiresAtMs - nowMs) / MS_PER_DAY)),
      graceDaysRemaining: SUBSCRIPTION_GRACE_DAYS,
      isAccessAllowed: true,
      isGameCenterAllowed: true,
      isGracePeriod: false,
    };
  }

  if (nowMs <= graceEndsMs) {
    return {
      plan: school.subscriptionPlan,
      status: 'GRACE_PERIOD',
      startsAt,
      expiresAt: expiresAtDate.toISOString(),
      graceEndsAt: graceEndsDate.toISOString(),
      daysRemaining: 0,
      graceDaysRemaining: Math.max(0, Math.ceil((graceEndsMs - nowMs) / MS_PER_DAY)),
      isAccessAllowed: false,
      isGameCenterAllowed: false,
      isGracePeriod: true,
    };
  }

  return {
    plan: school.subscriptionPlan,
    status: 'EXPIRED',
    startsAt,
    expiresAt: expiresAtDate.toISOString(),
    graceEndsAt: graceEndsDate.toISOString(),
    daysRemaining: 0,
    graceDaysRemaining: 0,
    isAccessAllowed: false,
    isGameCenterAllowed: false,
    isGracePeriod: false,
  };
}
