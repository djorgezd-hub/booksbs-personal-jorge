import { PLAN_LIMITS } from '@/types'
import type { UserPlan } from '@/types'

interface UsageBarProps {
  plan: UserPlan
  used: number
}

export function UsageBar({ plan, used }: UsageBarProps) {
  const limit = PLAN_LIMITS[plan].exams_per_month
  const isUnlimited = limit === Infinity
  const percentage = isUnlimited ? 0 : Math.min((used / limit) * 100, 100)
  const remaining = isUnlimited ? Infinity : limit - used
  const isNearLimit = !isUnlimited && percentage >= 80
  const isAtLimit = !isUnlimited && used >= limit

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">
          {isUnlimited
            ? `${used} exámenes creados este mes`
            : `${used} de ${limit} exámenes este mes`}
        </span>
        {!isUnlimited && (
          <span
            className={`font-medium ${
              isAtLimit
                ? 'text-red-600'
                : isNearLimit
                ? 'text-amber-600'
                : 'text-gray-500'
            }`}
          >
            {isAtLimit ? 'Límite alcanzado' : `${remaining} restantes`}
          </span>
        )}
      </div>

      {!isUnlimited && (
        <div className="h-2 w-full rounded-full bg-gray-100">
          <div
            className={`h-2 rounded-full transition-all ${
              isAtLimit
                ? 'bg-red-500'
                : isNearLimit
                ? 'bg-amber-500'
                : 'bg-indigo-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}

      {isUnlimited && (
        <div className="flex items-center gap-1.5 text-xs text-indigo-600">
          <span>✓</span>
          <span>Exámenes ilimitados con tu plan Maestro</span>
        </div>
      )}
    </div>
  )
}
